import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { db, elementsTable, pagesTable } from "@workspace/db";
import { requireAuth, type AuthedRequest } from "../middlewares/requireAuth";
import { formatElement } from "./pages";

const router = Router();

// GET /api/pages/:id/elements
router.get("/:id/elements", requireAuth, async (req, res) => {
  try {
    const { clerkId } = req as AuthedRequest;
    const pageId = parseInt(String(req.params.id));
    if (isNaN(pageId)) { res.status(400).json({ error: "Invalid id" }); return; }

    const [page] = await db
      .select()
      .from(pagesTable)
      .where(and(eq(pagesTable.id, pageId), eq(pagesTable.clerkId, clerkId)));
    if (!page) { res.status(404).json({ error: "Not found" }); return; }

    const elements = await db.select().from(elementsTable).where(eq(elementsTable.pageId, pageId));
    res.json(elements.map(formatElement));
  } catch (err) {
    req.log.error({ err }, "Failed to list elements");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/pages/:id/elements
router.post("/:id/elements", requireAuth, async (req, res) => {
  try {
    const { clerkId } = req as AuthedRequest;
    const pageId = parseInt(String(req.params.id));
    if (isNaN(pageId)) { res.status(400).json({ error: "Invalid id" }); return; }

    const [page] = await db
      .select()
      .from(pagesTable)
      .where(and(eq(pagesTable.id, pageId), eq(pagesTable.clerkId, clerkId)));
    if (!page) { res.status(404).json({ error: "Not found" }); return; }

    const { type, x = 100, y = 100, width = 200, height = 100, rotation = 0, opacity = 1, zIndex = 0, animation = "none", animationDelay = 0, props = {} } = req.body;

    const [element] = await db
      .insert(elementsTable)
      .values({ pageId, type, x, y, width, height, rotation, opacity, zIndex, animation, animationDelay, props })
      .returning();

    res.status(201).json(formatElement(element));
  } catch (err) {
    req.log.error({ err }, "Failed to create element");
    res.status(500).json({ error: "Internal server error" });
  }
});

// PUT /api/pages/:id/elements/batch
router.put("/:id/elements/batch", requireAuth, async (req, res) => {
  try {
    const { clerkId } = req as AuthedRequest;
    const pageId = parseInt(String(req.params.id));
    if (isNaN(pageId)) { res.status(400).json({ error: "Invalid id" }); return; }

    const [page] = await db
      .select()
      .from(pagesTable)
      .where(and(eq(pagesTable.id, pageId), eq(pagesTable.clerkId, clerkId)));
    if (!page) { res.status(404).json({ error: "Not found" }); return; }

    const { elements = [] } = req.body;

    // Delete all existing elements for this page
    await db.delete(elementsTable).where(eq(elementsTable.pageId, pageId));

    if (elements.length === 0) {
      // Update page updatedAt
      await db.update(pagesTable).set({ updatedAt: new Date() }).where(eq(pagesTable.id, pageId));
      res.json([]);
      return;
    }

    // Insert new batch
    const rows = elements.map((el: Record<string, unknown>, idx: number) => ({
      pageId,
      type: (el.type as string) || "text",
      x: (el.x as number) ?? 100,
      y: (el.y as number) ?? 100,
      width: (el.width as number) ?? 200,
      height: (el.height as number) ?? 100,
      rotation: (el.rotation as number) ?? 0,
      opacity: (el.opacity as number) ?? 1,
      zIndex: (el.zIndex as number) ?? idx,
      animation: (el.animation as string) ?? "none",
      animationDelay: (el.animationDelay as number) ?? 0,
      props: (el.props as Record<string, unknown>) ?? {},
    }));

    const inserted = await db.insert(elementsTable).values(rows).returning();

    await db.update(pagesTable).set({ updatedAt: new Date() }).where(eq(pagesTable.id, pageId));

    res.json(inserted.map(formatElement));
  } catch (err) {
    req.log.error({ err }, "Failed to batch update elements");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
