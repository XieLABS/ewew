import { Router } from "express";
import { eq, desc, inArray } from "drizzle-orm";
import { db, pagesTable, elementsTable } from "@workspace/db";

const router = Router();

function generateSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 30);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || "page"}-${suffix}`;
}

function formatPage(page: typeof pagesTable.$inferSelect, elements: typeof elementsTable.$inferSelect[] = []) {
  return {
    id: page.id,
    title: page.title,
    slug: page.slug,
    isPublished: page.isPublished,
    theme: page.theme,
    background: page.background,
    viewCount: page.viewCount,
    reactionCounts: {
      heart: page.reactionHeart,
      cry: page.reactionCry,
      fire: page.reactionFire,
      eyes: page.reactionEyes,
      star: page.reactionStar,
    },
    elements: elements.map(formatElement),
    createdAt: page.createdAt,
    updatedAt: page.updatedAt,
  };
}

function formatElement(el: typeof elementsTable.$inferSelect) {
  return {
    id: el.id,
    pageId: el.pageId,
    type: el.type,
    x: el.x,
    y: el.y,
    width: el.width,
    height: el.height,
    rotation: el.rotation,
    opacity: el.opacity,
    zIndex: el.zIndex,
    animation: el.animation,
    animationDelay: el.animationDelay,
    props: el.props,
  };
}

// GET /api/pages?ids=1,2,3 — fetch pages by IDs (stored in localStorage on client)
router.get("/", async (req, res) => {
  try {
    const raw = req.query.ids as string | undefined;
    if (!raw) { res.json([]); return; }
    const ids = raw.split(",").map(Number).filter(n => !isNaN(n) && n > 0);
    if (ids.length === 0) { res.json([]); return; }

    const pages = await db
      .select()
      .from(pagesTable)
      .where(inArray(pagesTable.id, ids))
      .orderBy(desc(pagesTable.updatedAt));

    res.json(pages.map((p) => formatPage(p)));
  } catch (err) {
    req.log.error({ err }, "Failed to list pages");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/pages — create page
router.post("/", async (req, res) => {
  try {
    const { title = "Untitled Page", theme = "romantic" } = req.body;
    const slug = generateSlug(title);
    const [page] = await db
      .insert(pagesTable)
      .values({ title, slug, theme })
      .returning();

    res.status(201).json(formatPage(page));
  } catch (err) {
    req.log.error({ err }, "Failed to create page");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/pages/:id
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

    const [page] = await db.select().from(pagesTable).where(eq(pagesTable.id, id));
    if (!page) { res.status(404).json({ error: "Not found" }); return; }

    const elements = await db.select().from(elementsTable).where(eq(elementsTable.pageId, id));
    res.json(formatPage(page, elements));
  } catch (err) {
    req.log.error({ err }, "Failed to get page");
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /api/pages/:id
router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

    const { title, theme, background } = req.body;
    const updates: Partial<typeof pagesTable.$inferInsert> = { updatedAt: new Date() };
    if (title !== undefined) updates.title = title;
    if (theme !== undefined) updates.theme = theme;
    if (background !== undefined) updates.background = background;

    const [page] = await db
      .update(pagesTable)
      .set(updates)
      .where(eq(pagesTable.id, id))
      .returning();

    if (!page) { res.status(404).json({ error: "Not found" }); return; }
    const elements = await db.select().from(elementsTable).where(eq(elementsTable.pageId, id));
    res.json(formatPage(page, elements));
  } catch (err) {
    req.log.error({ err }, "Failed to update page");
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/pages/:id
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

    await db.delete(elementsTable).where(eq(elementsTable.pageId, id));
    const [page] = await db.delete(pagesTable).where(eq(pagesTable.id, id)).returning();
    if (!page) { res.status(404).json({ error: "Not found" }); return; }
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete page");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/pages/:id/publish
router.post("/:id/publish", async (req, res) => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

    const [page] = await db
      .update(pagesTable)
      .set({ isPublished: true, updatedAt: new Date() })
      .where(eq(pagesTable.id, id))
      .returning();

    if (!page) { res.status(404).json({ error: "Not found" }); return; }
    const elements = await db.select().from(elementsTable).where(eq(elementsTable.pageId, id));
    res.json(formatPage(page, elements));
  } catch (err) {
    req.log.error({ err }, "Failed to publish page");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/pages/:id/unpublish
router.post("/:id/unpublish", async (req, res) => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

    const [page] = await db
      .update(pagesTable)
      .set({ isPublished: false, updatedAt: new Date() })
      .where(eq(pagesTable.id, id))
      .returning();

    if (!page) { res.status(404).json({ error: "Not found" }); return; }
    const elements = await db.select().from(elementsTable).where(eq(elementsTable.pageId, id));
    res.json(formatPage(page, elements));
  } catch (err) {
    req.log.error({ err }, "Failed to unpublish page");
    res.status(500).json({ error: "Internal server error" });
  }
});

export { formatPage, formatElement };
export default router;
