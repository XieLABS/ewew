import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useListPages, useCreatePage, useGetMyStats, useDeletePage, usePublishPage, useUnpublishPage, useGetRecentPages, getListPagesQueryKey, getGetMyStatsQueryKey, getGetRecentPagesQueryKey } from "@workspace/api-client-react";
import { Plus, Eye, Heart, Star, MoreVertical, Globe, FileEdit, UserCircle, Clock } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useClerk } from "@clerk/react";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { signOut } = useClerk();

  const { data: stats, isLoading: statsLoading } = useGetMyStats({ query: { queryKey: getGetMyStatsQueryKey() } });
  const { data: pages, isLoading: pagesLoading } = useListPages({ query: { queryKey: getListPagesQueryKey() } });
  const { data: recentPages } = useGetRecentPages({ query: { queryKey: getGetRecentPagesQueryKey() } });

  const createPage = useCreatePage();
  const deletePage = useDeletePage();
  const publishPage = usePublishPage();
  const unpublishPage = useUnpublishPage();

  const handleCreate = () => {
    createPage.mutate({ data: { title: "New Page", theme: "romantic" } }, {
      onSuccess: (page) => {
        setLocation(`/editor/${page.id}`);
      }
    });
  };

  const handleDelete = (id: number) => {
    deletePage.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPagesQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetMyStatsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetRecentPagesQueryKey() });
      }
    });
  };

  const handleTogglePublish = (id: number, isPublished: boolean) => {
    const mutation = isPublished ? unpublishPage : publishPage;
    mutation.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPagesQueryKey() });
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#fff0f3] p-6 md:p-12 font-sans">
      <div className="max-w-6xl mx-auto space-y-12">
        <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
             <Link href="/">
               <img src="/logo.svg" alt="PageCrush Logo" className="w-12 h-12 cursor-pointer" />
             </Link>
             <div>
               <h1 className="text-3xl font-serif font-bold text-[#3d1a24]">Your Pages</h1>
               <p className="text-[#3d1a24]/60">Manage your glowing creations</p>
             </div>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" className="rounded-xl text-[#3d1a24]/70 hover:text-[#3d1a24] hover:bg-white/50" onClick={() => signOut({ redirectUrl: "/" })}>
              <UserCircle className="w-5 h-5 mr-2" />
              Sign Out
            </Button>
            <Button onClick={handleCreate} disabled={createPage.isPending} className="bg-[#ff477e] hover:bg-[#e03e6e] text-white rounded-xl shadow-md h-12 px-6 border-0">
              <Plus className="w-5 h-5 mr-2" />
              New Page
            </Button>
          </div>
        </header>

        {statsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-32 rounded-2xl bg-white/50" />
            <Skeleton className="h-32 rounded-2xl bg-white/50" />
            <Skeleton className="h-32 rounded-2xl bg-white/50" />
          </div>
        ) : stats ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="rounded-2xl border-white shadow-sm bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-[#3d1a24]/50 uppercase tracking-wider">Total Views</p>
                    <p className="text-4xl font-bold text-[#3d1a24] mt-2">{stats.totalViews}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-400">
                    <Eye className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-2xl border-white shadow-sm bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-[#3d1a24]/50 uppercase tracking-wider">Total Reactions</p>
                    <p className="text-4xl font-bold text-[#3d1a24] mt-2">{stats.totalReactions}</p>
                  </div>
                  <div className="w-12 h-12 bg-[#fff0f3] rounded-full flex items-center justify-center text-[#ff477e]">
                    <Heart className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-2xl border-white shadow-sm bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-[#3d1a24]/50 uppercase tracking-wider">Published</p>
                    <p className="text-4xl font-bold text-[#3d1a24] mt-2">{stats.publishedPages} <span className="text-xl text-[#3d1a24]/30 font-normal">/ {stats.totalPages}</span></p>
                  </div>
                  <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center text-green-400">
                    <Globe className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : null}

        {recentPages && recentPages.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[#3d1a24] flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#ff477e]" /> Jump Back In
            </h2>
            <div className="flex gap-4 overflow-x-auto pb-4 snap-x">
              {recentPages.map(page => (
                <div 
                  key={page.id} 
                  onClick={() => setLocation(`/editor/${page.id}`)}
                  className="shrink-0 w-64 aspect-video bg-white/80 backdrop-blur-sm rounded-2xl border border-white p-4 cursor-pointer hover:shadow-lg transition-all hover:-translate-y-1 snap-start relative overflow-hidden group"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-[#fce4ec] to-[#f8bbd9] opacity-20 group-hover:opacity-40 transition-opacity"></div>
                  <h3 className="font-serif font-bold text-xl text-[#3d1a24] relative z-10">{page.title}</h3>
                  <p className="text-sm text-[#3d1a24]/60 mt-1 relative z-10">Edited recently</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-6">
          <h2 className="text-xl font-bold text-[#3d1a24]">All Pages</h2>
          {pagesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-64 rounded-2xl bg-white/50" />)}
            </div>
          ) : pages?.length === 0 ? (
            <div className="bg-white/50 backdrop-blur-sm rounded-3xl border border-dashed border-[#ff477e]/30 p-12 text-center flex flex-col items-center justify-center shadow-sm">
              <div className="w-20 h-20 bg-[#fff0f3] rounded-full flex items-center justify-center text-[#ff477e] mb-6 shadow-inner">
                <Star className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-serif font-bold text-[#3d1a24] mb-2">No pages yet</h3>
              <p className="text-[#3d1a24]/60 mb-8 max-w-sm">Create your first PageCrush to share a luminous, animated message with someone special.</p>
              <Button onClick={handleCreate} disabled={createPage.isPending} className="bg-[#ff477e] hover:bg-[#e03e6e] text-white rounded-xl shadow-md px-8 py-6 h-auto text-lg">
                <Plus className="w-5 h-5 mr-2" />
                Create a Page
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pages?.map(page => (
                <Card key={page.id} className="group rounded-2xl border-white bg-white/80 backdrop-blur-sm shadow-sm overflow-hidden hover:shadow-xl transition-all hover:-translate-y-1 relative">
                  <div className="aspect-[4/3] bg-gradient-to-br from-[#fce4ec] to-[#f8bbd9] flex items-center justify-center p-6 relative overflow-hidden">
                    <span className="font-serif text-3xl text-center text-[#3d1a24] font-bold opacity-70 leading-tight">{page.title}</span>
                    <div className="absolute inset-0 bg-white/0 group-hover:bg-white/20 transition-colors cursor-pointer" onClick={() => setLocation(`/editor/${page.id}`)} />
                  </div>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-bold text-[#3d1a24] truncate max-w-[180px]">{page.title}</h3>
                        <p className="text-xs text-[#3d1a24]/60 mt-1">
                          {page.isPublished ? <span className="text-green-500 font-bold flex items-center gap-1"><Globe className="w-3 h-3"/> Published</span> : <span className="text-amber-500 font-bold flex items-center gap-1"><FileEdit className="w-3 h-3"/> Draft</span>}
                        </p>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-[#3d1a24]/50 hover:text-[#3d1a24] hover:bg-black/5">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="rounded-xl border-white shadow-lg bg-white/95 backdrop-blur-md">
                          <DropdownMenuItem onClick={() => setLocation(`/editor/${page.id}`)} className="cursor-pointer">
                            Edit Canvas
                          </DropdownMenuItem>
                          {page.isPublished && (
                            <DropdownMenuItem onClick={() => setLocation(`/p/${page.slug}`)} className="cursor-pointer">
                              View Live
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem onClick={() => handleTogglePublish(page.id, page.isPublished)} className="cursor-pointer">
                            {page.isPublished ? "Unpublish" : "Publish"}
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-500 focus:text-red-600 focus:bg-red-50 cursor-pointer" onClick={() => handleDelete(page.id)}>
                            Delete Page
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-[#3d1a24]/60 font-medium">
                      <div className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        <span>{page.viewCount}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[#ff477e]/80">
                        <Heart className="w-4 h-4" />
                        <span>{(page.reactionCounts?.heart || 0) + (page.reactionCounts?.fire || 0) + (page.reactionCounts?.star || 0) + (page.reactionCounts?.eyes || 0) + (page.reactionCounts?.cry || 0)}</span>
                      </div>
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
