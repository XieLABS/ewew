import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useLocation } from "wouter";
import { Rnd } from "react-rnd";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetPage, useUpdatePage, useListElements, useBatchUpdateElements, useCreateElement, useDeleteElement, usePublishPage, useUnpublishPage, getGetPageQueryKey, getListElementsQueryKey } from "@workspace/api-client-react";
import { Type, Image as ImageIcon, Square, SmilePlus, Loader2, ArrowLeft, Save, Trash2, Check, Settings, Globe, MousePointer2, Undo, Redo, LayoutTemplate } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

interface EditorElement {
  id: number;
  type: 'text' | 'image' | 'emoji' | 'shape' | 'button';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  opacity?: number;
  zIndex: number;
  animation?: string;
  animationDelay?: number;
  props?: any;
}

export default function Editor() {
  const { id } = useParams();
  const pageId = Number(id);
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: page, isLoading: pageLoading } = useGetPage(pageId, {
    query: { enabled: !!pageId, queryKey: getGetPageQueryKey(pageId) }
  });

  const { data: serverElements, isLoading: elementsLoading } = useListElements(pageId, {
    query: { enabled: !!pageId, queryKey: getListElementsQueryKey(pageId) }
  });

  const createElement = useCreateElement();
  const updatePage = useUpdatePage();
  const publishPage = usePublishPage();
  const unpublishPage = useUnpublishPage();
  const batchUpdateElements = useBatchUpdateElements();
  const deleteElement = useDeleteElement();

  const handleTogglePublish = () => {
    if (!page) return;
    const mutation = page.isPublished ? unpublishPage : publishPage;
    mutation.mutate({ id: pageId }, {
      onSuccess: (data) => {
        queryClient.setQueryData(getGetPageQueryKey(pageId), data);
      }
    });
  };

  const [elements, setElements] = useState<EditorElement[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('elements');
  const initializedForId = useRef<number | null>(null);

  // Undo/Redo history
  const [history, setHistory] = useState<EditorElement[][]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Auto-save refs
  const lastSavedElements = useRef<EditorElement[]>([]);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize elements from server
  useEffect(() => {
    if (serverElements && initializedForId.current !== pageId) {
      initializedForId.current = pageId;
      const parsed = serverElements.map(e => ({
        ...e,
        type: e.type as any
      }));
      setElements(parsed);
      lastSavedElements.current = JSON.parse(JSON.stringify(parsed));
      setHistory([JSON.parse(JSON.stringify(parsed))]);
      setHistoryIndex(0);
    }
  }, [serverElements, pageId]);

  // Push to history
  const pushHistory = useCallback((newElements: EditorElement[]) => {
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(JSON.parse(JSON.stringify(newElements)));
      if (newHistory.length > 20) newHistory.shift(); // Keep max 20
      setHistoryIndex(newHistory.length - 1);
      return newHistory;
    });
  }, [historyIndex]);

  // Auto-save logic
  const triggerAutoSave = useCallback((newElements: EditorElement[]) => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    
    setIsSaving(true);
    saveTimeoutRef.current = setTimeout(() => {
      batchUpdateElements.mutate({
        id: pageId,
        data: {
          elements: newElements.map(e => ({
            type: e.type as any,
            x: e.x,
            y: e.y,
            width: e.width,
            height: e.height,
            rotation: e.rotation,
            opacity: e.opacity,
            zIndex: e.zIndex,
            animation: e.animation,
            animationDelay: e.animationDelay,
            props: e.props
          }))
        }
      }, {
        onSuccess: () => {
          setIsSaving(false);
          lastSavedElements.current = JSON.parse(JSON.stringify(newElements));
        },
        onError: () => {
          setIsSaving(false);
        }
      });
    }, 2000);
  }, [pageId, batchUpdateElements]);

  const updateElement = (id: number, changes: Partial<EditorElement>) => {
    const newElements = elements.map(e => e.id === id ? { ...e, ...changes } : e);
    setElements(newElements);
    triggerAutoSave(newElements);
  };

  const updateElementAndHistory = (id: number, changes: Partial<EditorElement>) => {
    const newElements = elements.map(e => e.id === id ? { ...e, ...changes } : e);
    setElements(newElements);
    pushHistory(newElements);
    triggerAutoSave(newElements);
  }

  const handleAddText = () => {
    const newEl: any = {
      type: 'text',
      x: 10, y: 10, width: 80, height: 10,
      zIndex: elements.length + 1,
      props: { content: 'Double click to edit', fontSize: 24, color: '#000000', fontFamily: 'Nunito' }
    };
    
    createElement.mutate({ id: pageId, data: newEl }, {
      onSuccess: (saved) => {
        const fullEl = { ...newEl, id: saved.id };
        const newElements = [...elements, fullEl];
        setElements(newElements);
        setSelectedId(saved.id);
        pushHistory(newElements);
        lastSavedElements.current = newElements;
      }
    });
  };

  const handleAddShape = () => {
    const newEl: any = {
      type: 'shape',
      x: 30, y: 30, width: 40, height: 20,
      zIndex: elements.length + 1,
      props: { shapeType: 'rectangle', color: '#ff477e' }
    };
    
    createElement.mutate({ id: pageId, data: newEl }, {
      onSuccess: (saved) => {
        const fullEl = { ...newEl, id: saved.id };
        const newElements = [...elements, fullEl];
        setElements(newElements);
        setSelectedId(saved.id);
        pushHistory(newElements);
        lastSavedElements.current = newElements;
      }
    });
  };

  const handleAddEmoji = () => {
    const newEl: any = {
      type: 'emoji',
      x: 40, y: 40, width: 20, height: 10,
      zIndex: elements.length + 1,
      props: { char: '💖' }
    };
    
    createElement.mutate({ id: pageId, data: newEl }, {
      onSuccess: (saved) => {
        const fullEl = { ...newEl, id: saved.id };
        const newElements = [...elements, fullEl];
        setElements(newElements);
        setSelectedId(saved.id);
        pushHistory(newElements);
        lastSavedElements.current = newElements;
      }
    });
  };

  const handleAddButton = () => {
    const newEl: any = {
      type: 'button',
      x: 20, y: 50, width: 60, height: 8,
      zIndex: elements.length + 1,
      props: { label: 'Click Me', url: 'https://example.com', color: '#ff477e' }
    };
    
    createElement.mutate({ id: pageId, data: newEl }, {
      onSuccess: (saved) => {
        const fullEl = { ...newEl, id: saved.id };
        const newElements = [...elements, fullEl];
        setElements(newElements);
        setSelectedId(saved.id);
        pushHistory(newElements);
        lastSavedElements.current = newElements;
      }
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch(`/api/uploads/image`, { method: 'POST', body: form });
      const { url } = await res.json();
      
      const newEl: any = {
        type: 'image',
        x: 20, y: 20, width: 60, height: 30,
        zIndex: elements.length + 1,
        props: { url }
      };
      
      createElement.mutate({ id: pageId, data: newEl }, {
        onSuccess: (saved) => {
          const fullEl = { ...newEl, id: saved.id };
          const newElements = [...elements, fullEl];
          setElements(newElements);
          setSelectedId(saved.id);
          pushHistory(newElements);
          lastSavedElements.current = newElements;
        }
      });
    } catch (err) {
      console.error("Failed to upload image", err);
    }
  };

  const handleDelete = () => {
    if (selectedId) {
      deleteElement.mutate({ elementId: selectedId }, {
        onSuccess: () => {
          const newElements = elements.filter(e => e.id !== selectedId);
          setElements(newElements);
          setSelectedId(null);
          pushHistory(newElements);
          triggerAutoSave(newElements);
        }
      });
    }
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      const newElements = history[newIndex];
      setElements(newElements);
      triggerAutoSave(newElements);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      const newElements = history[newIndex];
      setElements(newElements);
      triggerAutoSave(newElements);
    }
  };

  const handleUpdatePageSettings = (changes: any) => {
    updatePage.mutate({ id: pageId, data: changes }, {
      onSuccess: (data) => {
        queryClient.setQueryData(getGetPageQueryKey(pageId), data);
      }
    });
  };

  if (pageLoading || elementsLoading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-pink-500" /></div>;
  }

  if (!page) return <div>Page not found</div>;

  const selectedEl = elements.find(e => e.id === selectedId);

  // Derive theme colors
  const themeClasses = {
    romantic: 'theme-romantic bg-[#fff0f3] text-[#3d1a24]',
    dark: 'theme-dark bg-[#0d0d0d] text-gray-200 border-gray-800',
    cute: 'theme-cute bg-[#fdf6ff] text-[#4a3b52]',
  }[page.theme || 'romantic'];

  const getCanvasBackground = () => {
    if (!page.background) return 'linear-gradient(135deg, #fce4ec, #f8bbd9)';
    if (page.background.type === 'solid') return page.background.value;
    if (page.background.type === 'gradient' && page.background.gradient) {
      return `linear-gradient(${page.background.gradient.angle || 135}deg, ${page.background.gradient.from || '#fce4ec'}, ${page.background.gradient.to || '#f8bbd9'})`;
    }
    return 'linear-gradient(135deg, #fce4ec, #f8bbd9)';
  };

  return (
    <div className={`flex flex-col h-screen overflow-hidden ${themeClasses}`}>
      {/* Top Toolbar */}
      <header className="h-14 bg-white/50 backdrop-blur-md border-b border-black/5 flex items-center justify-between px-4 z-50 shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/dashboard")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-2">
            <Input 
              value={page.title} 
              onChange={(e) => handleUpdatePageSettings({ title: e.target.value })} 
              className="font-serif font-bold text-lg bg-transparent border-transparent hover:border-gray-200 focus:bg-white w-48 px-2"
            />
            <div className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded bg-black/5 text-current opacity-70">
              {isSaving ? <><Loader2 className="w-3 h-3 animate-spin" /> Saving...</> : <><Check className="w-3 h-3" /> Saved</>}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 mr-4">
            <Button variant="ghost" size="icon" onClick={handleUndo} disabled={historyIndex <= 0} className="h-8 w-8"><Undo className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" onClick={handleRedo} disabled={historyIndex >= history.length - 1} className="h-8 w-8"><Redo className="w-4 h-4" /></Button>
          </div>
          <div className="flex bg-black/5 p-1 rounded-lg mr-4">
            <Button variant="ghost" size="sm" onClick={handleAddText} className="h-8 hover:bg-white"><Type className="w-4 h-4 mr-1" /> Text</Button>
            <Button variant="ghost" size="sm" onClick={handleAddShape} className="h-8 hover:bg-white"><Square className="w-4 h-4 mr-1" /> Shape</Button>
            <Button variant="ghost" size="sm" onClick={handleAddEmoji} className="h-8 hover:bg-white"><SmilePlus className="w-4 h-4 mr-1" /> Emoji</Button>
            <Button variant="ghost" size="sm" onClick={handleAddButton} className="h-8 hover:bg-white"><LayoutTemplate className="w-4 h-4 mr-1" /> Link</Button>
            <label className="cursor-pointer">
              <div className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 hover:bg-white h-8 px-3">
                <ImageIcon className="w-4 h-4 mr-1" /> Image
              </div>
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>
          </div>
          <Button variant="outline" size="sm" onClick={() => setLocation(`/p/${page.slug}`)} className="bg-white">
            <Globe className="w-4 h-4 mr-2" /> Preview
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Left Panel */}
        <aside className="w-72 bg-white/80 backdrop-blur-md border-r border-black/5 shrink-0 flex flex-col z-40">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex-1 flex flex-col">
            <div className="px-4 py-2 border-b border-black/5">
              <TabsList className="w-full grid grid-cols-2 bg-black/5">
                <TabsTrigger value="elements">Element</TabsTrigger>
                <TabsTrigger value="page">Page</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="elements" className="flex-1 overflow-y-auto p-0 m-0 border-0 focus-visible:ring-0">
              {selectedEl ? (
                <div className="p-4 space-y-6">
                  {/* Position/Size */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase opacity-50">Layout (%)</h3>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-xs opacity-70 mb-1 block">X Pos</label>
                        <Input type="number" value={Math.round(selectedEl.x)} onChange={e => updateElementAndHistory(selectedEl.id, { x: Number(e.target.value) })} className="h-8 text-xs bg-white" />
                      </div>
                      <div>
                        <label className="text-xs opacity-70 mb-1 block">Y Pos</label>
                        <Input type="number" value={Math.round(selectedEl.y)} onChange={e => updateElementAndHistory(selectedEl.id, { y: Number(e.target.value) })} className="h-8 text-xs bg-white" />
                      </div>
                      <div>
                        <label className="text-xs opacity-70 mb-1 block">Width</label>
                        <Input type="number" value={Math.round(selectedEl.width)} onChange={e => updateElementAndHistory(selectedEl.id, { width: Number(e.target.value) })} className="h-8 text-xs bg-white" />
                      </div>
                      <div>
                        <label className="text-xs opacity-70 mb-1 block">Height</label>
                        <Input type="number" value={Math.round(selectedEl.height)} onChange={e => updateElementAndHistory(selectedEl.id, { height: Number(e.target.value) })} className="h-8 text-xs bg-white" />
                      </div>
                    </div>
                  </div>

                  {/* Text specific */}
                  {selectedEl.type === 'text' && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold uppercase opacity-50">Text</h3>
                      <div>
                        <label className="text-xs opacity-70 mb-1 block">Content</label>
                        <Input 
                          value={selectedEl.props?.content || ''} 
                          onChange={e => updateElement(selectedEl.id, { props: { ...selectedEl.props, content: e.target.value } })} 
                          onBlur={e => updateElementAndHistory(selectedEl.id, { props: { ...selectedEl.props, content: e.target.value } })}
                          className="h-8 text-xs bg-white" 
                        />
                      </div>
                      <div>
                        <label className="text-xs opacity-70 mb-1 block">Font Family</label>
                        <select 
                          className="w-full h-8 text-xs rounded-md border border-input bg-white px-3 py-1"
                          value={selectedEl.props?.fontFamily || 'Nunito'}
                          onChange={e => updateElementAndHistory(selectedEl.id, { props: { ...selectedEl.props, fontFamily: e.target.value } })}
                        >
                          <option value="Nunito">Nunito</option>
                          <option value="Playfair Display">Playfair Display</option>
                          <option value="Lora">Lora</option>
                          <option value="Great Vibes">Great Vibes</option>
                          <option value="Dancing Script">Dancing Script</option>
                          <option value="Space Grotesk">Space Grotesk</option>
                          <option value="Rajdhani">Rajdhani</option>
                          <option value="Bebas Neue">Bebas Neue</option>
                          <option value="Pacifico">Pacifico</option>
                          <option value="Quicksand">Quicksand</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs opacity-70 mb-1 block">Color</label>
                        <div className="flex gap-2">
                          <Input 
                            type="color" 
                            value={selectedEl.props?.color || '#000000'} 
                            onChange={e => updateElementAndHistory(selectedEl.id, { props: { ...selectedEl.props, color: e.target.value } })} 
                            className="h-8 w-8 p-0 border-0 bg-transparent cursor-pointer" 
                          />
                          <Input 
                            value={selectedEl.props?.color || '#000000'} 
                            onChange={e => updateElementAndHistory(selectedEl.id, { props: { ...selectedEl.props, color: e.target.value } })} 
                            className="h-8 text-xs flex-1 bg-white" 
                          />
                        </div>
                      </div>
                    </div>
                  )}

                   {/* Shape specific */}
                   {selectedEl.type === 'shape' && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold uppercase opacity-50">Shape</h3>
                      <div>
                        <label className="text-xs opacity-70 mb-1 block">Shape Type</label>
                        <select 
                          className="w-full h-8 text-xs rounded-md border border-input bg-white px-3 py-1"
                          value={selectedEl.props?.shapeType || 'rectangle'}
                          onChange={e => updateElementAndHistory(selectedEl.id, { props: { ...selectedEl.props, shapeType: e.target.value } })}
                        >
                          <option value="rectangle">Rectangle</option>
                          <option value="circle">Circle</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs opacity-70 mb-1 block">Color</label>
                        <div className="flex gap-2">
                          <Input 
                            type="color" 
                            value={selectedEl.props?.color || '#ff477e'} 
                            onChange={e => updateElementAndHistory(selectedEl.id, { props: { ...selectedEl.props, color: e.target.value } })} 
                            className="h-8 w-8 p-0 border-0 cursor-pointer" 
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Emoji specific */}
                  {selectedEl.type === 'emoji' && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold uppercase opacity-50">Emoji</h3>
                      <div>
                        <label className="text-xs opacity-70 mb-1 block">Character</label>
                        <Input 
                          value={selectedEl.props?.char || '💖'} 
                          onChange={e => updateElementAndHistory(selectedEl.id, { props: { ...selectedEl.props, char: e.target.value } })} 
                          className="h-8 text-xs bg-white text-2xl" 
                        />
                      </div>
                    </div>
                  )}

                  {/* Button specific */}
                  {selectedEl.type === 'button' && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold uppercase opacity-50">Button</h3>
                      <div>
                        <label className="text-xs opacity-70 mb-1 block">Label</label>
                        <Input 
                          value={selectedEl.props?.label || ''} 
                          onChange={e => updateElementAndHistory(selectedEl.id, { props: { ...selectedEl.props, label: e.target.value } })} 
                          className="h-8 text-xs bg-white" 
                        />
                      </div>
                      <div>
                        <label className="text-xs opacity-70 mb-1 block">URL</label>
                        <Input 
                          value={selectedEl.props?.url || ''} 
                          onChange={e => updateElementAndHistory(selectedEl.id, { props: { ...selectedEl.props, url: e.target.value } })} 
                          className="h-8 text-xs bg-white" 
                        />
                      </div>
                      <div>
                        <label className="text-xs opacity-70 mb-1 block">Color</label>
                        <div className="flex gap-2">
                          <Input 
                            type="color" 
                            value={selectedEl.props?.color || '#ff477e'} 
                            onChange={e => updateElementAndHistory(selectedEl.id, { props: { ...selectedEl.props, color: e.target.value } })} 
                            className="h-8 w-8 p-0 border-0 cursor-pointer" 
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Animation */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase opacity-50">Animation</h3>
                    <div>
                      <select 
                        className="w-full h-8 text-xs rounded-md border border-input bg-white px-3 py-1"
                        value={selectedEl.animation || 'none'}
                        onChange={e => updateElementAndHistory(selectedEl.id, { animation: e.target.value })}
                      >
                        <option value="none">None</option>
                        <option value="fadeIn">Fade In</option>
                        <option value="float">Float</option>
                        <option value="glowPulse">Glow Pulse</option>
                        <option value="bounce">Bounce</option>
                        <option value="zoomIn">Zoom In</option>
                      </select>
                    </div>
                  </div>

                  <Button variant="destructive" size="sm" onClick={handleDelete} className="w-full mt-8">
                    <Trash2 className="w-4 h-4 mr-2" /> Delete Element
                  </Button>
                </div>
              ) : (
                <div className="p-8 text-center opacity-50 text-sm flex flex-col items-center">
                  <MousePointer2 className="w-8 h-8 mb-4 opacity-50" />
                  Select an element on the canvas to edit its properties
                </div>
              )}
            </TabsContent>

            <TabsContent value="page" className="flex-1 overflow-y-auto p-4 m-0 border-0 focus-visible:ring-0 space-y-6">
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase opacity-50">Theme</h3>
                <div className="grid grid-cols-3 gap-2">
                  <button onClick={() => handleUpdatePageSettings({ theme: 'romantic' })} className={`h-12 rounded-md border ${page.theme === 'romantic' ? 'ring-2 ring-primary border-transparent' : 'border-transparent'} bg-[#fff0f3] text-[#3d1a24] text-xs font-medium`}>Romantic</button>
                  <button onClick={() => handleUpdatePageSettings({ theme: 'cute' })} className={`h-12 rounded-md border ${page.theme === 'cute' ? 'ring-2 ring-primary border-transparent' : 'border-transparent'} bg-[#fdf6ff] text-[#4a3b52] text-xs font-medium`}>Cute</button>
                  <button onClick={() => handleUpdatePageSettings({ theme: 'dark' })} className={`h-12 rounded-md border ${page.theme === 'dark' ? 'ring-2 ring-primary border-transparent' : 'border-black/20'} bg-[#1a1a2e] text-white text-xs font-medium`}>Dark</button>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase opacity-50">Background</h3>
                <div>
                  <label className="text-xs opacity-70 mb-1 block">Type</label>
                  <select 
                    className="w-full h-8 text-xs rounded-md border border-input bg-white px-3 py-1"
                    value={page.background?.type || 'gradient'}
                    onChange={e => handleUpdatePageSettings({ background: { ...page.background, type: e.target.value } })}
                  >
                    <option value="solid">Solid Color</option>
                    <option value="gradient">Gradient</option>
                  </select>
                </div>
                
                {page.background?.type === 'solid' && (
                  <div>
                    <label className="text-xs opacity-70 mb-1 block">Color</label>
                    <Input 
                      type="color" 
                      value={page.background?.value || '#ffffff'} 
                      onChange={e => handleUpdatePageSettings({ background: { ...page.background, value: e.target.value } })} 
                      className="h-8 w-full p-0 border-0 cursor-pointer" 
                    />
                  </div>
                )}

                {(!page.background?.type || page.background?.type === 'gradient') && (
                  <>
                    <div>
                      <label className="text-xs opacity-70 mb-1 block">Color 1</label>
                      <Input 
                        type="color" 
                        value={page.background?.gradient?.from || '#fce4ec'} 
                        onChange={e => handleUpdatePageSettings({ background: { ...page.background, gradient: { ...page.background?.gradient, from: e.target.value } } })} 
                        className="h-8 w-full p-0 border-0 cursor-pointer" 
                      />
                    </div>
                    <div>
                      <label className="text-xs opacity-70 mb-1 block">Color 2</label>
                      <Input 
                        type="color" 
                        value={page.background?.gradient?.to || '#f8bbd9'} 
                        onChange={e => handleUpdatePageSettings({ background: { ...page.background, gradient: { ...page.background?.gradient, to: e.target.value } } })} 
                        className="h-8 w-full p-0 border-0 cursor-pointer" 
                      />
                    </div>
                  </>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </aside>

        {/* Canvas Area */}
        <main 
          className="flex-1 overflow-auto bg-black/5 flex items-center justify-center p-8"
          onClick={() => setSelectedId(null)}
        >
          {/* Mobile phone sized canvas */}
          <div 
            className="w-[390px] h-[844px] shadow-2xl relative overflow-hidden ring-1 ring-black/5"
            style={{
              background: getCanvasBackground()
            }}
            onClick={e => e.stopPropagation()}
          >
            {elements.map(el => {
              const isSelected = selectedId === el.id;
              
              return (
                <Rnd
                  key={el.id}
                  size={{ width: `${el.width}%`, height: `${el.height}%` }}
                  position={{ x: (el.x / 100) * 390, y: (el.y / 100) * 844 }}
                  onDragStop={(e, d) => {
                    const newX = (d.x / 390) * 100;
                    const newY = (d.y / 844) * 100;
                    updateElementAndHistory(el.id, { x: newX, y: newY });
                  }}
                  onResizeStop={(e, dir, ref, delta, position) => {
                    const newWidth = (parseFloat(ref.style.width) / 390) * 100;
                    const newHeight = (parseFloat(ref.style.height) / 844) * 100;
                    const newX = (position.x / 390) * 100;
                    const newY = (position.y / 844) * 100;
                    updateElementAndHistory(el.id, { width: newWidth, height: newHeight, x: newX, y: newY });
                  }}
                  bounds="parent"
                  className={isSelected ? "ring-2 ring-primary z-[100]" : "hover:ring-1 hover:ring-primary/50"}
                  style={{ zIndex: el.zIndex }}
                  onClick={(e: any) => {
                    e.stopPropagation();
                    setSelectedId(el.id);
                  }}
                >
                  <div className="w-full h-full relative group">
                    {el.type === 'text' && (
                      <div className="w-full h-full flex items-center justify-center text-center break-words" style={{
                        color: el.props?.color || '#000',
                        fontSize: `${el.props?.fontSize || 16}px`,
                        fontFamily: el.props?.fontFamily || 'inherit'
                      }}>
                        {el.props?.content || 'Text'}
                      </div>
                    )}
                    {el.type === 'shape' && (
                      <div className="w-full h-full" style={{
                        backgroundColor: el.props?.color || '#ff477e',
                        borderRadius: el.props?.shapeType === 'circle' ? '50%' : '0'
                      }} />
                    )}
                    {el.type === 'emoji' && (
                      <div className="w-full h-full flex items-center justify-center" style={{ fontSize: `${el.height * 8.44}px` }}>
                        <span style={{fontFamily: "apple color emoji, segoe ui emoji, noto color emoji, android emoji, emojisymbols, emojione mozilla, twemoji mozilla, segoe ui symbol, sans-serif"}}>{el.props?.char || '💖'}</span>
                      </div>
                    )}
                    {el.type === 'image' && (
                      <img src={el.props?.url || ''} alt="" className="w-full h-full object-cover pointer-events-none" />
                    )}
                    {el.type === 'button' && (
                      <div className="w-full h-full flex items-center justify-center pointer-events-none">
                        <Button 
                          className="w-full h-full rounded-xl"
                          style={{
                            backgroundColor: el.props?.color || '#ff477e',
                            color: '#fff'
                          }}
                        >
                          {el.props?.label || 'Button'}
                        </Button>
                      </div>
                    )}
                  </div>
                </Rnd>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}
