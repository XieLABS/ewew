import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useGetPublicPage, useRecordView, useAddReaction, getGetPublicPageQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function PublicPage() {
  const { slug } = useParams();
  const [, setLocation] = useLocation();
  const [hasViewed, setHasViewed] = useState(false);

  const { data: page, isLoading, error } = useGetPublicPage(slug || "", {
    query: {
      enabled: !!slug,
      queryKey: getGetPublicPageQueryKey(slug || "")
    }
  });

  const recordView = useRecordView();
  const addReaction = useAddReaction();

  useEffect(() => {
    if (page && !hasViewed && slug) {
      recordView.mutate({ slug });
      setHasViewed(true);
    }
  }, [page, hasViewed, slug, recordView]);

  if (isLoading) {
    return <div className="min-h-[100dvh] flex items-center justify-center bg-[#fff0f3]"><Skeleton className="w-32 h-32 rounded-full opacity-50" /></div>;
  }

  if (error || !page) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-[#fff0f3] flex-col gap-4">
        <h1 className="text-3xl font-serif font-bold text-[#3d1a24]">Page not found</h1>
        <Button onClick={() => setLocation("/")} className="bg-[#ff477e] hover:bg-[#e03e6e] rounded-xl text-white">Return Home</Button>
      </div>
    );
  }

  const handleReaction = (type: 'heart' | 'cry' | 'fire' | 'eyes' | 'star') => {
    if (slug) {
      addReaction.mutate({ slug, data: { type } });
    }
  };

  const renderBackground = () => {
    if (!page.background) return <div className="absolute inset-0 bg-[#fff0f3]" />;
    
    if (page.background.type === 'solid') {
      return <div className="absolute inset-0" style={{ backgroundColor: page.background.value }} />;
    } else if (page.background.type === 'gradient' && page.background.gradient) {
      return (
        <div 
          className="absolute inset-0" 
          style={{ 
            background: `linear-gradient(${page.background.gradient.angle || 135}deg, ${page.background.gradient.from || '#fce4ec'}, ${page.background.gradient.to || '#f8bbd9'})` 
          }} 
        />
      );
    }
    return <div className="absolute inset-0 bg-[#fff0f3]" />;
  };

  return (
    <div className={`relative min-h-[100dvh] w-full overflow-hidden flex flex-col font-sans theme-${page.theme || 'romantic'}`}>
      {/* Background layer */}
      {renderBackground()}

      {/* Canvas Area */}
      <main className="flex-1 relative w-full max-w-[430px] mx-auto overflow-hidden">
        {page.elements?.map((el) => {
          const style: React.CSSProperties = {
            position: 'absolute',
            left: `${el.x}%`,
            top: `${el.y}%`,
            width: `${el.width}%`,
            height: `${el.height}%`,
            transform: `rotate(${el.rotation || 0}deg)`,
            opacity: el.opacity !== undefined ? el.opacity : 1,
            zIndex: el.zIndex,
            animationDelay: `${el.animationDelay || 0}ms`,
          };

          let content = null;
          if (el.type === 'text') {
            const props = el.props as any || {};
            content = (
              <div 
                style={{ 
                  color: props.color || '#000', 
                  fontSize: `${props.fontSize || 16}px`,
                  fontFamily: props.fontFamily || 'inherit',
                  fontWeight: props.bold ? 'bold' : 'normal',
                  fontStyle: props.italic ? 'italic' : 'normal',
                  textDecoration: props.underline ? 'underline' : 'none',
                  textShadow: props.shadow ? '0 2px 10px rgba(0,0,0,0.2)' : 'none',
                  width: '100%', height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  wordBreak: 'break-word'
                }}
              >
                {props.content || 'Text'}
              </div>
            );
          } else if (el.type === 'shape') {
            const props = el.props as any || {};
            content = (
              <div 
                style={{ 
                  backgroundColor: props.color || '#ff477e', 
                  borderRadius: props.shapeType === 'circle' ? '50%' : '0',
                  width: '100%', height: '100%' 
                }} 
              />
            );
          } else if (el.type === 'image') {
            const props = el.props as any || {};
            content = props.url ? <img src={props.url} alt="" className="w-full h-full object-cover" draggable={false} /> : <div className="w-full h-full bg-black/10 backdrop-blur" />;
          } else if (el.type === 'emoji') {
            const props = el.props as any || {};
            content = <div className="w-full h-full flex items-center justify-center" style={{ fontSize: `${el.height * 8}px` }}>
               <span style={{fontFamily: "apple color emoji, segoe ui emoji, noto color emoji, android emoji, emojisymbols, emojione mozilla, twemoji mozilla, segoe ui symbol, sans-serif"}}>{props.char || '💖'}</span>
            </div>;
          } else if (el.type === 'button') {
            const props = el.props as any || {};
            content = (
              <a href={props.url || '#'} target="_blank" rel="noopener noreferrer" className="w-full h-full block">
                <Button 
                  className="w-full h-full rounded-xl shadow-lg transition-transform hover:scale-105"
                  style={{ backgroundColor: props.color || '#ff477e', color: '#fff' }}
                >
                  {props.label || 'Click Me'}
                </Button>
              </a>
            );
          }

          // Add simple animation class if applicable
          const animationClass = el.animation && el.animation !== 'none' ? `animate-${el.animation.toLowerCase()}` : '';

          return (
            <div key={el.id} style={style} className={animationClass}>
              {content}
            </div>
          );
        })}
      </main>

      {/* Reaction Bar */}
      <div className="absolute bottom-6 left-0 right-0 flex justify-center z-50">
        <div className="bg-white/80 backdrop-blur-md rounded-full shadow-2xl border border-white/50 p-2 flex items-center gap-2">
          {[
            { type: 'heart', emoji: '❤️', count: page.reactionCounts?.heart || 0 },
            { type: 'fire', emoji: '🔥', count: page.reactionCounts?.fire || 0 },
            { type: 'eyes', emoji: '😍', count: page.reactionCounts?.eyes || 0 },
            { type: 'cry', emoji: '😭', count: page.reactionCounts?.cry || 0 },
            { type: 'star', emoji: '⭐', count: page.reactionCounts?.star || 0 },
          ].map(({ type, emoji, count }) => (
            <button 
              key={type}
              onClick={() => handleReaction(type as any)}
              className="group relative w-12 h-12 rounded-full hover:bg-white flex items-center justify-center text-2xl transition-all hover:scale-110 active:scale-95 shadow-sm hover:shadow-md"
            >
              <span className="sr-only">React {type}</span>
              <span aria-hidden="true" style={{fontFamily: "apple color emoji, segoe ui emoji, noto color emoji, android emoji, emojisymbols, emojione mozilla, twemoji mozilla, segoe ui symbol, sans-serif"}}>{emoji}</span>
              {count > 0 && (
                <span className="absolute -top-2 -right-2 bg-pink-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Badge */}
      <div className="absolute bottom-4 right-4 z-40">
        <a href={import.meta.env.BASE_URL} className="text-[10px] uppercase tracking-widest font-bold text-black/20 hover:text-black/50 transition-colors drop-shadow-sm mix-blend-overlay">
          Made with PageCrush
        </a>
      </div>
    </div>
  );
}
