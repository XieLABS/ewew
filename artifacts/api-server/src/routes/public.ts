import { Router } from "express";
import { eq, sql } from "drizzle-orm";
import { db, pagesTable, elementsTable } from "@workspace/db";
import { formatElement } from "./pages";

const router = Router();

// GET /api/p/:slug — public page view
router.get("/:slug", async (req, res) => {
  try {
    const { slug } = req.params;
    const [page] = await db
      .select()
      .from(pagesTable)
      .where(eq(pagesTable.slug, slug));

    const isPreview = req.query.preview === "1";
    if (!page || (!page.isPublished && !isPreview)) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    const elements = await db
      .select()
      .from(elementsTable)
      .where(eq(elementsTable.pageId, page.id));

    res.json({
      id: page.id,
      title: page.title,
      slug: page.slug,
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
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get public page");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/p/:slug/view — increment view count
router.post("/:slug/view", async (req, res) => {
  try {
    const { slug } = req.params;
    const [page] = await db
      .update(pagesTable)
      .set({ viewCount: sql`${pagesTable.viewCount} + 1` })
      .where(eq(pagesTable.slug, slug))
      .returning();

    if (!page) { res.status(404).json({ error: "Not found" }); return; }
    res.json({ viewCount: page.viewCount });
  } catch (err) {
    req.log.error({ err }, "Failed to record view");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/p/:slug/reactions — get reaction counts
router.get("/:slug/reactions", async (req, res) => {
  try {
    const { slug } = req.params;
    const [page] = await db
      .select()
      .from(pagesTable)
      .where(eq(pagesTable.slug, slug));

    if (!page) { res.status(404).json({ error: "Not found" }); return; }
    res.json({
      heart: page.reactionHeart,
      cry: page.reactionCry,
      fire: page.reactionFire,
      eyes: page.reactionEyes,
      star: page.reactionStar,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get reactions");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/p/:slug/reactions — add reaction (anonymous)
router.post("/:slug/reactions", async (req, res) => {
  try {
    const { slug } = req.params;
    const { type } = req.body;

    const validTypes = ["heart", "cry", "fire", "eyes", "star"];
    if (!validTypes.includes(type)) {
      res.status(400).json({ error: "Invalid reaction type" });
      return;
    }

    const updates = {
      heart: { reactionHeart: sql`${pagesTable.reactionHeart} + 1` },
      cry: { reactionCry: sql`${pagesTable.reactionCry} + 1` },
      fire: { reactionFire: sql`${pagesTable.reactionFire} + 1` },
      eyes: { reactionEyes: sql`${pagesTable.reactionEyes} + 1` },
      star: { reactionStar: sql`${pagesTable.reactionStar} + 1` },
    } as const;

    const [page] = await db
      .update(pagesTable)
      .set(updates[type as keyof typeof updates])
      .where(eq(pagesTable.slug, slug))
      .returning();

    if (!page) { res.status(404).json({ error: "Not found" }); return; }

    res.json({
      heart: page.reactionHeart,
      cry: page.reactionCry,
      fire: page.reactionFire,
      eyes: page.reactionEyes,
      star: page.reactionStar,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to add reaction");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
