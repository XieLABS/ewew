import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCreatePage, useDeletePage, usePublishPage, useUnpublishPage } from "@workspace/api-client-react";
import { Plus, Eye, Heart, Globe, FileEdit, Trash2, MoreVertical, Loader2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { getLocalPageIds, addLocalPageId, removeLocalPageId } from "@/lib/localPages";
import type { Page } from "@workspace/api-client-react";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPages = async () => {
    const ids = getLocalPageIds();
    if (ids.length === 0) { setPages([]); setLoading(false); return; }
    try {
      const res = await fetch(`/api/pages?ids=${ids.join(",")}`);
      const data = await res.json();
      setPages(data);
    } catch {
      setPages([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPages(); }, []);

  const createPage = useCreatePage();
  const deletePage = useDeletePage();
  const publishPage = usePublishPage();
  const unpublishPage = useUnpublishPage();

  const handleCreate = () => {
    createPage.mutate({ data: { title: "New Page", theme: "romantic" } }, {
      onSuccess: (page) => {
        addLocalPageId(page.id);
        setLocation(`/editor/${page.id}`);
      }
    });
  };

  const handleDelete = (id: number) => {
    deletePage.mutate({ id }, {
      onSuccess: () => {
        removeLocalPageId(id);
        setPages(prev => prev.filter(p => p.id !== id));
      }
    });
  };

  const handleTogglePublish = (id: number, isPublished: boolean) => {
    const mutation = isPublished ? unpublishPage : publishPage;
    mutation.mutate({ id }, {
      onSuccess: (updated) => {
        setPages(prev => prev.map(p => p.id === id ? updated : p));
      }
    });
  };

  const totalViews = pages.reduce((s, p) => s + (p.viewCount ?? 0), 0);
  const totalHearts = pages.reduce((s, p) => s + (p.reactionCounts?.heart ?? 0), 0);

  return (
    <div className="min-h-screen bg-[#fff0f3] font-sans">
      {/* Header */}
      <header className="border-b border-pink-100 bg-white/70 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <img src="/logo.svg" alt="PageCrush" className="w-9 h-9" />
            <span className="text-xl font-serif font-bold text-[#ff477e]">PageCrush</span>
          </Link>
          <Button
            className="bg-[#ff477e] hover:bg-[#e03e6e] text-white rounded-xl shadow-md shadow-[#ff477e]/20 font-bold border-0 gap-2"
            onClick={handleCreate}
            disabled={createPage.isPending}
          >
            {createPage.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            New Page
          </Button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-10 space-y-10">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Pages", value: pages.length, icon: FileEdit },
            { label: "Total views", value: totalViews, icon: Eye },
            { label: "Hearts", value: totalHearts, icon: Heart },
          ].map(({ label, value, icon: Icon }) => (
            <Card key={label} className="bg-white/80 border-pink-100 shadow-sm">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#ff477e]/10 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-[#ff477e]" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#3d1a24]">{value}</div>
                  <div className="text-sm text-[#3d1a24]/50">{label}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Pages grid */}
        <div>
          <h2 className="text-xl font-bold text-[#3d1a24] mb-5">Your Pages</h2>

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="w-8 h-8 text-[#ff477e] animate-spin" />
            </div>
          ) : pages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="text-6xl mb-5">🌸</div>
              <h3 className="text-xl font-bold text-[#3d1a24] mb-2">No pages yet</h3>
              <p className="text-[#3d1a24]/50 mb-6">Create your first emotional page and share it with someone special.</p>
              <Button
                className="bg-[#ff477e] hover:bg-[#e03e6e] text-white rounded-xl font-bold border-0 gap-2"
                onClick={handleCreate}
              >
                <Plus className="w-4 h-4" /> Create first page
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {pages.map(page => (
                <Card key={page.id} className="bg-white/80 border-pink-100 shadow-sm hover:shadow-md transition-shadow group overflow-hidden">
                  {/* Theme preview strip */}
                  <div className={`h-2 w-full ${
                    page.theme === "dark" ? "bg-gradient-to-r from-purple-900 to-indigo-900" :
                    page.theme === "cute" ? "bg-gradient-to-r from-pink-300 to-yellow-200" :
                    "bg-gradient-to-r from-[#ff477e] to-[#ffb7c5]"
                  }`} />
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-[#3d1a24] truncate text-lg">{page.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                            page.isPublished
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-500"
                          }`}>
                            {page.isPublished ? "Published" : "Draft"}
                          </span>
                          <span className="text-xs text-[#3d1a24]/40 capitalize">{page.theme}</span>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-[#3d1a24]/40 hover:text-[#ff477e]">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setLocation(`/editor/${page.id}`)}>
                            <FileEdit className="w-4 h-4 mr-2" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleTogglePublish(page.id, page.isPublished)}>
                            <Globe className="w-4 h-4 mr-2" />
                            {page.isPublished ? "Unpublish" : "Publish"}
                          </DropdownMenuItem>
                          {page.isPublished && (
                            <DropdownMenuItem onClick={() => window.open(`/p/${page.slug}`, "_blank")}>
                              <Eye className="w-4 h-4 mr-2" /> View live
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            className="text-red-500 focus:text-red-500"
                            onClick={() => handleDelete(page.id)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-[#3d1a24]/50 mt-4">
                      <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {page.viewCount ?? 0}</span>
                      <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5" /> {page.reactionCounts?.heart ?? 0}</span>
                    </div>

                    <div className="flex gap-2 mt-4">
                      <Button
                        className="flex-1 bg-[#ff477e] hover:bg-[#e03e6e] text-white rounded-lg font-bold border-0 text-sm h-8"
                        onClick={() => setLocation(`/editor/${page.id}`)}
                      >
                        Edit
                      </Button>
                      {page.isPublished && (
                        <Button
                          variant="outline"
                          className="flex-1 border-pink-200 text-[#ff477e] hover:bg-pink-50 rounded-lg text-sm h-8"
                          onClick={() => window.open(`/p/${page.slug}`, "_blank")}
                        >
                          View
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
