import { Router } from "express";
import { eq, desc, sql } from "drizzle-orm";
import { db, pagesTable, elementsTable } from "@workspace/db";
import { requireAuth, type AuthedRequest } from "../middlewares/requireAuth";
import { formatPage } from "./pages";

const router = Router();

// GET /api/users/me/stats
router.get("/me/stats", requireAuth, async (req, res) => {
  try {
    const { clerkId } = req as AuthedRequest;

    const pages = await db
      .select()
      .from(pagesTable)
      .where(eq(pagesTable.clerkId, clerkId));

    const totalPages = pages.length;
    const publishedPages = pages.filter((p) => p.isPublished).length;
    const totalViews = pages.reduce((sum, p) => sum + p.viewCount, 0);
    const totalReactions = pages.reduce(
      (sum, p) =>
        sum +
        p.reactionHeart +
        p.reactionCry +
        p.reactionFire +
        p.reactionEyes +
        p.reactionStar,
      0,
    );

    res.json({ totalPages, publishedPages, totalViews, totalReactions });
  } catch (err) {
    req.log.error({ err }, "Failed to get user stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/users/me/pages/recent
router.get("/me/pages/recent", requireAuth, async (req, res) => {
  try {
    const { clerkId } = req as AuthedRequest;

    const pages = await db
      .select()
      .from(pagesTable)
      .where(eq(pagesTable.clerkId, clerkId))
      .orderBy(desc(pagesTable.updatedAt))
      .limit(5);

    res.json(pages.map((p) => formatPage(p)));
  } catch (err) {
    req.log.error({ err }, "Failed to get recent pages");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
