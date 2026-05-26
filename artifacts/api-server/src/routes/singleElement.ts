import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, elementsTable } from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";
import { formatElement } from "./pages";

const router = Router();

// PATCH /api/elements/:elementId
router.patch("/:elementId", requireAuth, async (req, res) => {
  try {
    const elementId = parseInt(String(req.params.elementId));
    if (isNaN(elementId)) { res.status(400).json({ error: "Invalid id" }); return; }

    const { x, y, width, height, rotation, opacity, zIndex, animation, animationDelay, props } = req.body;
    const updates: Partial<typeof elementsTable.$inferInsert> = { updatedAt: new Date() };
    if (x !== undefined) updates.x = x;
    if (y !== undefined) updates.y = y;
    if (width !== undefined) updates.width = width;
    if (height !== undefined) updates.height = height;
    if (rotation !== undefined) updates.rotation = rotation;
    if (opacity !== undefined) updates.opacity = opacity;
    if (zIndex !== undefined) updates.zIndex = zIndex;
    if (animation !== undefined) updates.animation = animation;
    if (animationDelay !== undefined) updates.animationDelay = animationDelay;
    if (props !== undefined) updates.props = props;

    const [element] = await db
      .update(elementsTable)
      .set(updates)
      .where(eq(elementsTable.id, elementId))
      .returning();

    if (!element) { res.status(404).json({ error: "Not found" }); return; }
    res.json(formatElement(element));
  } catch (err) {
    req.log.error({ err }, "Failed to update element");
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/elements/:elementId
router.delete("/:elementId", requireAuth, async (req, res) => {
  try {
    const elementId = parseInt(String(req.params.elementId));
    if (isNaN(elementId)) { res.status(400).json({ error: "Invalid id" }); return; }

    const [el] = await db.delete(elementsTable).where(eq(elementsTable.id, elementId)).returning();
    if (!el) { res.status(404).json({ error: "Not found" }); return; }
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete element");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
