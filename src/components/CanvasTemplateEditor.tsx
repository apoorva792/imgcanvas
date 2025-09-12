import React, { useEffect, useRef, useState, useCallback, act } from 'react';
import { Canvas as FabricCanvas, FabricObject, Textbox, FabricImage, Point, Rect, Circle as FabricCircle, Line as FabricLine, Triangle, Group } from 'fabric';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Type,
  Image as ImageIcon,
  Download,
  Trash2,
  Move,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Bold,
  Italic,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Plus,
  List as ListIcon,
  Square as SquareIcon,
  Circle as CircleIcon,
  ArrowRight,
  ArrowLeft,
  ArrowLeftRight,
  Minus,
  Slash,
  Loader2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { listingsApi } from '@/lib/api';

interface CanvasTemplateEditorProps {
  onImageGenerated?: (imageUrl: string) => void;
  initialWidth?: number;
  initialHeight?: number;
  setInitialWidth?: React.Dispatch<React.SetStateAction<number>>;
  setInitialHeight?: React.Dispatch<React.SetStateAction<number>>;
  autoTextOnOpen?: boolean;
  selectedListing?: any;
  setSelectedListing?: React.Dispatch<React.SetStateAction<any>>;
  setEditListing?: React.Dispatch<React.SetStateAction<any>>;
}

export const CanvasTemplateEditor: React.FC<CanvasTemplateEditorProps> = ({
  onImageGenerated,
  initialWidth,
  initialHeight,
  setInitialWidth,
  setInitialHeight,
  autoTextOnOpen = false,
  selectedListing,
  setSelectedListing,
  setEditListing
}) => {
  const { toast } = useToast();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fabricCanvas, setFabricCanvas] = useState<FabricCanvas | null>(null);
  const [activeObject, setActiveObject] = useState<FabricObject | null>(null);
  const [activeTool, setActiveTool] = useState<'select' | 'text' | 'image'>('select');

  // Text properties
  const [fontSize, setFontSize] = useState(40);
  const [fontFamily, setFontFamily] = useState('Arial');
  const [textColor, setTextColor] = useState('#000000');
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [isStrike, setIsStrike] = useState(false);
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right' | 'justify'>('left');
  const [lineHeight, setLineHeight] = useState(1.2);
  const [letterSpacing, setLetterSpacing] = useState(0);
  const [textBgEnabled, setTextBgEnabled] = useState(false);
  const [textBgColor, setTextBgColor] = useState('#ffffff');
  const hasAutoInsertedTextRef = useRef(false);
  // History stacks for undo/redo
  const undoStack = useRef<string[]>([]);
  const redoStack = useRef<string[]>([]);
  const [multiplier, setMultiplier] = useState(2);

  const [imageCanvasLoading, setImageCanvasLoading] = useState(false);

  // Initialize Fabric.js canvas
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = new FabricCanvas(canvasRef.current, {
      width: initialWidth,
      height: initialHeight,
      backgroundColor: '#ffffff',
      preserveObjectStacking: true
    });

    // Canvas event listeners
    canvas.on('selection:created', () => {
      setActiveObject(canvas.getActiveObject() ?? null);
    });

    canvas.on('selection:updated', () => {
      setActiveObject(canvas.getActiveObject() ?? null);
    });

    canvas.on('selection:cleared', () => {
      setActiveObject(null);
    });

    canvas.on('object:modified', () => {
      canvas.renderAll();
    });

    setFabricCanvas(canvas);
    // seed history
    undoStack.current = [JSON.stringify(canvas.toJSON())];
    redoStack.current = [];
    toast({
      title: "Canvas Ready",
      description: "Canvas ready! Start creating your template!",
    });

    return () => {
      canvas.dispose();
    };
  }, [initialWidth, initialHeight, multiplier]);

  const pushHistory = useCallback(() => {
    if (!fabricCanvas) return;
    try {
      const json = JSON.stringify(fabricCanvas.toJSON());
      const top = undoStack.current[undoStack.current.length - 1];
      if (top !== json) {
        undoStack.current.push(json);
        if (undoStack.current.length > 50) undoStack.current.shift();
        redoStack.current = [];
      }
    } catch { }
  }, [fabricCanvas]);

  const handleUndo = useCallback(() => {
    if (!fabricCanvas || undoStack.current.length < 2) return;
    const current = undoStack.current.pop();
    if (!current) return;
    const prev = undoStack.current[undoStack.current.length - 1];
    redoStack.current.push(current);
    fabricCanvas.loadFromJSON(prev, () => fabricCanvas.renderAll());
  }, [fabricCanvas]);

  const handleRedo = useCallback(() => {
    if (!fabricCanvas || redoStack.current.length === 0) return;
    const next = redoStack.current.pop() as string;
    undoStack.current.push(next);
    fabricCanvas.loadFromJSON(next, () => fabricCanvas.renderAll());
  }, [fabricCanvas]);

  // Add text to canvas
  const addText = useCallback(() => {
    if (!fabricCanvas) return;

    const canvasCenterX = fabricCanvas.getWidth() / 2;
    const canvasCenterY = fabricCanvas.getHeight() / 2;

    const textbox = new Textbox('Add your text here', {
      left: canvasCenterX,
      top: canvasCenterY,
      originX: 'center',
      originY: 'center',
      fontFamily: fontFamily,
      fontSize: fontSize,
      fill: textColor,
      fontWeight: isBold ? 'bold' : 'normal',
      fontStyle: isItalic ? 'italic' : 'normal',
      textAlign: textAlign,
      underline: isUnderline,
      linethrough: isStrike,
      lineHeight: lineHeight,
      charSpacing: Math.round(letterSpacing * 1000),
      textBackgroundColor: textBgEnabled ? textBgColor : undefined,
      width: Math.min(600, (fabricCanvas.getWidth?.() || 1000) * 0.6),
      splitByGrapheme: true,
      selectable: true,
      editable: true,
    });

    fabricCanvas.add(textbox);
    fabricCanvas.setActiveObject(textbox);
    fabricCanvas.renderAll();
    setActiveObject(textbox);
    toast({
      title: "Text added to canvas!",
      description: "Text has been added to the canvas.",
    });
    pushHistory();
  }, [fabricCanvas, fontSize, fontFamily, textColor, isBold, isItalic, isUnderline, isStrike, lineHeight, letterSpacing, textBgEnabled, textBgColor, textAlign, pushHistory]);

  // Auto-insert a text box when opening, if requested
  useEffect(() => {
    if (autoTextOnOpen && fabricCanvas && !hasAutoInsertedTextRef.current) {
      hasAutoInsertedTextRef.current = true;
      addText();
    }
  }, [autoTextOnOpen, fabricCanvas, addText]);

  // Add image to canvas
  const addImage = useCallback(() => {
    if (!fileInputRef.current) return;
    fileInputRef.current.click();
  }, []);

  // Handle image upload
  const handleImageUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !fabricCanvas) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const imgUrl = e.target?.result as string;

      FabricImage.fromURL(imgUrl).then((fabricImg) => {
        // Scale image if too large
        const maxSize = 400;
        const scale = Math.min(maxSize / fabricImg.width!, maxSize / fabricImg.height!);

        fabricImg.set({
          left: 50,
          top: 50,
          scaleX: scale,
          scaleY: scale,
        });

        fabricCanvas.add(fabricImg);
        fabricCanvas.setActiveObject(fabricImg);
        fabricCanvas.renderAll();
        setActiveObject(fabricImg);
        toast({
          title: "Image added to canvas!",
          description: "The image has been successfully added to the canvas.",
        });
      });
    };
    reader.readAsDataURL(file);

    // Reset input
    event.target.value = '';
  }, [fabricCanvas]);

  // Add image from URL to canvas
  const addImageFromUrl = useCallback((imgUrl: string) => {
    if (!fabricCanvas || !imgUrl) return;

    setImageCanvasLoading(true);
    // Disable cache by appending a cache-busting query param
    const cacheBustedUrl = imgUrl + (imgUrl.includes('?') ? '&' : '?') + 'cb=' + Date.now();

    FabricImage.fromURL(cacheBustedUrl, { crossOrigin: "anonymous" }).then((fabricImg: any) => {
      const maxSize = 400;
      const scale = Math.min(maxSize / fabricImg.width!, maxSize / fabricImg.height!);

      fabricImg.set({
        left: 50,
        top: 50,
        scaleX: scale,
        scaleY: scale,
      });

      fabricCanvas.add(fabricImg);
      fabricCanvas.setActiveObject(fabricImg);
      fabricCanvas.renderAll();
      setActiveObject(fabricImg);

      toast({
        title: "Image added to canvas!",
        description: "The image has been successfully added to the canvas.",
      });

      setImageCanvasLoading(false);
      pushHistory();
    })
  }, [fabricCanvas, pushHistory]);

  // Update active text object properties
  useEffect(() => {
    if (!activeObject || activeObject.type !== 'textbox') return;

    const textbox = activeObject as Textbox;
    textbox.set({
      fontSize: fontSize,
      fontFamily: fontFamily,
      fill: textColor,
      fontWeight: isBold ? 'bold' : 'normal',
      fontStyle: isItalic ? 'italic' : 'normal',
      textAlign: textAlign,
      underline: isUnderline,
      linethrough: isStrike,
      lineHeight: lineHeight,
      charSpacing: Math.round(letterSpacing * 1000),
      textBackgroundColor: textBgEnabled ? textBgColor : undefined,
    });

    fabricCanvas?.renderAll();
  }, [activeObject, fontSize, fontFamily, textColor, isBold, isItalic, isUnderline, isStrike, lineHeight, letterSpacing, textBgEnabled, textBgColor, textAlign, fabricCanvas]);

  // Delete selected object
  const deleteSelected = useCallback(() => {
    if (!fabricCanvas || !activeObject) return;

    fabricCanvas.remove(activeObject);
    fabricCanvas.renderAll();
    setActiveObject(null);
    toast({
      title: "Object deleted!",
      description: "The selected object has been removed.",
    });
  }, [fabricCanvas, activeObject]);

  // Clear canvas
  const clearCanvas = useCallback(() => {
    if (!fabricCanvas) return;

    fabricCanvas.clear();
    fabricCanvas.backgroundColor = '#ffffff';
    fabricCanvas.renderAll();
    setActiveObject(null);
    toast({
      title: "Canvas cleared!",
      description: "The canvas has been cleared."
    });
    pushHistory();
  }, [fabricCanvas, pushHistory]);

  // Add shapes & elements
  const addRectangle = useCallback(() => {
    if (!fabricCanvas) return;
    const rect = new Rect({
      left: 120,
      top: 120,
      width: 240,
      height: 140,
      fill: 'transparent',
      stroke: '#000000',
      strokeWidth: 2,
    });
    fabricCanvas.add(rect);
    fabricCanvas.setActiveObject(rect);
    fabricCanvas.renderAll();
    setActiveObject(rect as unknown as FabricObject);
    pushHistory();
  }, [fabricCanvas]);

  const addCircle = useCallback(() => {
    if (!fabricCanvas) return;
    const circle = new FabricCircle({
      left: 150,
      top: 150,
      radius: 70,
      fill: 'transparent',
      stroke: '#000000',
      strokeWidth: 2,
    });
    fabricCanvas.add(circle);
    fabricCanvas.setActiveObject(circle);
    fabricCanvas.renderAll();
    setActiveObject(circle as unknown as FabricObject);
    pushHistory();
  }, [fabricCanvas]);

  const addLine = useCallback(() => {
    if (!fabricCanvas) return;
    const line = new FabricLine([120, 200, 360, 200], {
      stroke: '#000000',
      strokeWidth: 3,
    });
    fabricCanvas.add(line);
    fabricCanvas.setActiveObject(line);
    fabricCanvas.renderAll();
    setActiveObject(line as unknown as FabricObject);
    pushHistory();
  }, [fabricCanvas]);

  const createArrowGroup = (left: number, top: number, type: 'left' | 'right' | 'both' | 'none' = 'right') => {
    const length = 240;
    const line = new FabricLine([0, 0, length, 0], {
      stroke: '#000000',
      strokeWidth: 3,
    });
    const headStart = new Triangle({
      left: -6,
      top: -6,
      width: 12,
      height: 12,
      fill: '#000000',
      angle: -90,
      visible: type === 'left' || type === 'both',
    });
    const headEnd = new Triangle({
      left: length - 6,
      top: -6,
      width: 12,
      height: 12,
      fill: '#000000',
      angle: 90,
      visible: type === 'right' || type === 'both',
    });
    const arrow = new Group([line, headStart, headEnd], {
      left,
      top,
      originX: 'left',
      originY: 'top',
      hasRotatingPoint: true,
      rotatingPointOffset: 30,
      transparentCorners: false,
      cornerStyle: 'circle',
    } as any);
    // ensure rotation handle is visible
    (arrow as any).setControlsVisibility?.({ mtr: true });
    (arrow as any).isArrow = true;
    (arrow as any).arrowType = type;
    return arrow;
  };

  const addArrow = useCallback(() => {
    if (!fabricCanvas) return;
    const arrow = createArrowGroup(120, 260, 'right');
    fabricCanvas.add(arrow);
    fabricCanvas.setActiveObject(arrow);
    fabricCanvas.renderAll();
    setActiveObject(arrow as unknown as FabricObject);
    pushHistory();
  }, [fabricCanvas]);

  const setArrowType = useCallback((type: 'left' | 'right' | 'both' | 'none') => {
    if (!fabricCanvas || !activeObject) return;
    const obj: any = activeObject;
    const group: any = obj.type === 'group' ? obj : null;
    if (!group || !group._objects || !(group as any).isArrow) return;
    const [, startHead, endHead] = group._objects;
    if (startHead) startHead.set('visible', type === 'left' || type === 'both');
    if (endHead) endHead.set('visible', type === 'right' || type === 'both');
    group.arrowType = type;
    fabricCanvas.requestRenderAll();
  }, [fabricCanvas, activeObject]);

  const setArrowRotation = useCallback((angle: number) => {
    if (!fabricCanvas || !activeObject) return;
    const obj: any = activeObject;
    const group: any = obj.type === 'group' ? obj : null;
    if (!group || !(group as any).isArrow) return;
    group.set('angle', angle % 360);
    group.setCoords();
    fabricCanvas.requestRenderAll();
  }, [fabricCanvas, activeObject]);

  // Bullet list helper for textbox
  const toBulletList = useCallback(() => {
    if (!fabricCanvas) return;
    let textbox: Textbox | null = null;
    const active = fabricCanvas.getActiveObject();
    if (active && active.type === 'textbox') {
      textbox = active as Textbox;
    }
    if (!textbox) {
      // create a new bullet textbox if none selected
      const canvasCenterX = fabricCanvas.getWidth() / 2;
      const canvasCenterY = fabricCanvas.getHeight() / 2;
      textbox = new Textbox('• ', {
        left: canvasCenterX,
        top: canvasCenterY,
        originX: 'center',
        originY: 'center',
        fontFamily: fontFamily,
        fontSize: fontSize,
        fill: textColor,
        width: Math.min(600, fabricCanvas.getWidth() * 0.6),
        splitByGrapheme: true,
        selectable: true,
        editable: true,
      });
      fabricCanvas.add(textbox);
      fabricCanvas.setActiveObject(textbox);
    } else {
      const lines = (textbox.text || '').split('\n');
      const newLines = lines.map((l) => (l.trim().startsWith('•') ? l : (l.length ? `• ${l}` : '• ')));
      textbox.set('text', newLines.join('\n'));
    }
    // mark textbox as bulleted and attach live behavior like Word
    (textbox as any).isBulleted = true;
    const normalizeBullets = () => {
      if (!(textbox as any).isBulleted) return;
      const original = textbox!.text || '';
      // If the user just pressed Enter, Fabric will leave a trailing \n
      if (original.endsWith('\n\n')) {
        (textbox as any).isBulleted = false;
        textbox!.set('text', original.replace(/\n+$/, '\n'));
        fabricCanvas.requestRenderAll();
        return;
      }
      if (original.endsWith('\n')) {
        textbox!.set('text', original + '• ');
        fabricCanvas.requestRenderAll();
        return;
      }
      // Ensure each line starts with a bullet
      const parts = original.split('\n');
      const newParts = parts.map((line) => {
        if (line.length === 0) return '• ';
        if (/^•\s/.test(line)) return line;
        return `• ${line.replace(/^•\s*/, '')}`;
      });
      const newText = newParts.join('\n');
      if (newText !== original) {
        textbox!.set('text', newText);
        fabricCanvas.requestRenderAll();
      }
    };
    // attach listeners once
    const anyTb = textbox as any;
    if (!anyTb._bulletListenerAttached) {
      anyTb._bulletListenerAttached = true;
      textbox!.on('changed', normalizeBullets);
      textbox!.on('editing:entered', normalizeBullets as any);
    }
    fabricCanvas.renderAll();
    setActiveObject(textbox as unknown as FabricObject);
  }, [fabricCanvas, fontFamily, fontSize, textColor]);

  // Export canvas as image
  const exportImage = useCallback(() => {
    if (!fabricCanvas) return;

    const dataURL = fabricCanvas.toDataURL({
      format: 'png',
      quality: 1,
      multiplier: multiplier
    });

    // Create download link
    const link = document.createElement('a');
    link.download = 'template-design.png';
    link.href = dataURL;
    link.click();

    // Call callback if provided
    if (onImageGenerated) {
      onImageGenerated(dataURL);
    }

    toast({
      title: "Success",
      description: "Template exported successfully!",
    });
  }, [fabricCanvas, onImageGenerated]);

  // Zoom controls
  const zoomIn = useCallback(() => {
    if (!fabricCanvas) return;
    const zoom = fabricCanvas.getZoom();
    fabricCanvas.setZoom(Math.min(zoom * 1.1, 3));
  }, [fabricCanvas]);

  const zoomOut = useCallback(() => {
    if (!fabricCanvas) return;
    const zoom = fabricCanvas.getZoom();
    fabricCanvas.setZoom(Math.max(zoom * 0.9, 0.1));
  }, [fabricCanvas]);

  const resetZoom = useCallback(() => {
    if (!fabricCanvas) return;
    fabricCanvas.setZoom(1);
    fabricCanvas.absolutePan(new Point(0, 0));
  }, [fabricCanvas]);

  const handleProductImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const result = await listingsApi.uploadProductImage(selectedListing._id, file);
        if (result.image_url) {
          setSelectedListing((prev) => ({
            ...prev,
            images: [...(prev.images || []), result.image_url],
          }));

          setEditListing((prev) => ({
            ...prev,
            images: [...(prev.images || []), result.image_url],
          }));

          toast({
            title: "Image Uploaded",
            description: "Product image uploaded successfully.",
          });
        }
      } catch (err: any) {
        toast({
          title: "Upload failed",
          description: err.message || "Failed to upload product image",
          variant: "destructive",
        });
      }
    }
  }

  const handleProductImageDelete = async (imageIndex: number) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await listingsApi.deleteListingProductImage(selectedListing._id, imageIndex);
      toast({
        title: "Deleted",
        description: "Product image deleted successfully.",
      });
      setSelectedListing((prev) => ({
        ...prev,
        images: prev.images.filter((_, index) => index !== imageIndex),
      }));
      setEditListing((prev) => ({
        ...prev,
        images: prev.images.filter((_, index) => index !== imageIndex),
      }));
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete product image",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 bg-card border-b">
        <div className="flex items-center gap-2 overflow-x-auto max-w-[65vw]">
          <Button
            variant={activeTool === 'select' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveTool('select')}
          >
            <Move className="w-4 h-4" />
            Select
          </Button>

          <Button
            variant={activeTool === 'text' ? 'default' : 'outline'}
            size="sm"
            onClick={() => {
              addText();
              setActiveTool('select');
            }}
          >
            <Type className="w-4 h-4" />
            Add Text
          </Button>

          <Button
            variant={activeTool === 'image' ? 'default' : 'outline'}
            size="sm"
            onClick={() => {
              setActiveTool('image');
              addImage();
            }}
          >
            <ImageIcon className="w-4 h-4" />
            Add Image
          </Button>

          {/* Horizontal elements bar */}
          <div className="ml-2 flex items-center gap-1">
            <Button variant="outline" size="sm" title="Rectangle" onClick={addRectangle}>
              <SquareIcon className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" title="Circle" onClick={addCircle}>
              <CircleIcon className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" title="Line" onClick={addLine}>
              <Minus className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" title="Arrow" onClick={addArrow}>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleUndo} disabled={undoStack.current.length < 2} title="Undo">
            <RotateCcw className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={handleRedo} disabled={redoStack.current.length === 0} title="Redo">
            Redo
          </Button>
          {/* crop/resize button removed as requested */}
          <Button variant="outline" size="sm" onClick={zoomOut}>
            <ZoomOut className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={resetZoom}>
            Reset
          </Button>
          <Button variant="outline" size="sm" onClick={zoomIn}>
            <ZoomIn className="w-4 h-4" />
          </Button>

          {activeObject && (
            <Button variant="destructive" size="sm" onClick={deleteSelected}>
              <Trash2 className="w-4 h-4" />
            </Button>
          )}

          <Button variant="outline" size="sm" onClick={clearCanvas}>
            Clear All
          </Button>

          <Button variant="default" size="sm" onClick={exportImage}>
            <Download className="w-4 h-4" />
            Export
          </Button>
          {activeObject && (
            <>
              <Button variant="outline" size="sm" onClick={() => {
                (activeObject as any).clone((cloned: any) => {
                  cloned.set({ left: (activeObject!.left || 0) + 20, top: (activeObject!.top || 0) + 20 });
                  fabricCanvas?.add(cloned);
                  fabricCanvas?.setActiveObject(cloned);
                  fabricCanvas?.renderAll();
                  pushHistory();
                });
              }}>Duplicate</Button>
              <Button variant="outline" size="sm" onClick={() => {
                const obj: any = activeObject;
                const locked = !!obj.lockMovementX;
                obj.set({ lockMovementX: !locked, lockMovementY: !locked, hasControls: locked, selectable: locked });
                obj.setCoords();
                fabricCanvas?.discardActiveObject();
                fabricCanvas?.renderAll();
              }}>Lock/Unlock</Button>
              <Button variant="outline" size="sm" onClick={() => {
                fabricCanvas.bringObjectForward(activeObject);
                fabricCanvas.renderAll();
              }}> Bring Front </Button>

              <Button variant="outline" size="sm" onClick={() => {
                fabricCanvas.sendObjectBackwards(activeObject);
                fabricCanvas.renderAll();
              }}> Send Back </Button>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Properties Panel */}
        <div className="w-80 bg-background border-r shrink-0">
          <div className="p-4 sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
            <div className="text-xs font-medium tracking-wide text-muted-foreground">Editor</div>
          </div>
          <ScrollArea className="h-[calc(100vh-4rem)] p-4 pr-3">
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Canvas Size Presets</h3>
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="canvas-size"
                      checked={initialWidth === 500 && initialHeight === 500 && multiplier === 2}
                      onChange={() => {
                        setInitialWidth?.(500);
                        setInitialHeight?.(500);
                        setMultiplier(2);
                      }}
                    />
                    <span>1000 x 1000</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="canvas-size"
                      checked={initialWidth === 500 && initialHeight === 500 && multiplier === 4}
                      onChange={() => {
                        setInitialWidth?.(500);
                        setInitialHeight?.(500);
                        setMultiplier(4);
                      }}
                    />
                    <span>2000 x 2000</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="canvas-size"
                      checked={initialWidth === 500 && initialHeight === 400 && multiplier === 4}
                      onChange={() => {
                        setInitialWidth?.(500);
                        setInitialHeight?.(400);
                        setMultiplier(4);
                      }}
                    />
                    <span>2000 x 1600</span>
                  </label>
                </div>
              </div>

              {(activeObject && ((activeObject as any).type === 'textbox' || typeof (activeObject as any).text === 'string')) && (
                <Card className="rounded-xl bg-muted/20 border shadow-sm">
                  <CardContent className="p-4 space-y-4">
                    <h3 className="font-semibold">Text Properties</h3>
                    <Separator />

                    <div>
                      <label className="text-sm font-medium">Font Size</label>
                      <Slider
                        value={[fontSize]}
                        onValueChange={(value) => setFontSize(value[0])}
                        min={12}
                        max={120}
                        step={1}
                        className="mt-2"
                      />
                      <span className="text-sm text-muted-foreground">{fontSize}px</span>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Font Family</label>
                      <select
                        value={fontFamily}
                        onChange={(e) => setFontFamily(e.target.value)}
                        className="w-full mt-1 p-2 border rounded-md"
                      >
                        <option value="Arial">Arial</option>
                        <option value="Helvetica">Helvetica</option>
                        <option value="Times New Roman">Times New Roman</option>
                        <option value="Georgia">Georgia</option>
                        <option value="Impact">Impact</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Text Color</label>
                      <Input
                        type="color"
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
                        className="w-full mt-1 h-10"
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant={isBold ? 'default' : 'secondary'}
                        size="icon"
                        className="rounded-full"
                        onClick={() => setIsBold(!isBold)}
                      >
                        <Bold className="w-4 h-4" />
                      </Button>
                      <Button
                        variant={isItalic ? 'default' : 'secondary'}
                        size="icon"
                        className="rounded-full"
                        onClick={() => setIsItalic(!isItalic)}
                      >
                        <Italic className="w-4 h-4" />
                      </Button>
                      <Button
                        variant={isUnderline ? 'default' : 'secondary'}
                        size="icon"
                        className="rounded-full"
                        onClick={() => setIsUnderline(!isUnderline)}
                      >
                        <span className="text-xs font-semibold">U</span>
                      </Button>
                      <Button
                        variant={isStrike ? 'default' : 'secondary'}
                        size="icon"
                        className="rounded-full"
                        onClick={() => setIsStrike(!isStrike)}
                      >
                        <span className="text-xs line-through font-semibold">S</span>
                      </Button>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant={textAlign === 'left' ? 'default' : 'secondary'}
                        size="icon"
                        className="rounded-full"
                        onClick={() => setTextAlign('left')}
                      >
                        <AlignLeft className="w-4 h-4" />
                      </Button>
                      <Button
                        variant={textAlign === 'center' ? 'default' : 'secondary'}
                        size="icon"
                        className="rounded-full"
                        onClick={() => setTextAlign('center')}
                      >
                        <AlignCenter className="w-4 h-4" />
                      </Button>
                      <Button
                        variant={textAlign === 'right' ? 'default' : 'secondary'}
                        size="icon"
                        className="rounded-full"
                        onClick={() => setTextAlign('right')}
                      >
                        <AlignRight className="w-4 h-4" />
                      </Button>
                      <Button
                        variant={textAlign === 'justify' ? 'default' : 'secondary'}
                        size="icon"
                        className="rounded-full"
                        onClick={() => setTextAlign('justify')}
                      >
                        <AlignJustify className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="pt-2">
                      <Button variant="secondary" size="sm" className="w-full justify-start" onClick={toBulletList}>
                        <ListIcon className="w-4 h-4" />
                        Bullet list
                      </Button>
                    </div>
                    <div className="pt-2 grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-sm font-medium">Line Height</label>
                        <Slider value={[lineHeight]} min={0.8} max={3} step={0.05} onValueChange={(v) => setLineHeight(Number(v[0]))} />
                        <span className="text-xs text-muted-foreground">{lineHeight.toFixed(2)}</span>
                      </div>
                      <div>
                        <label className="text-sm font-medium">Letter Spacing</label>
                        <Slider value={[letterSpacing]} min={-0.1} max={1} step={0.01} onValueChange={(v) => setLetterSpacing(Number(v[0]))} />
                        <span className="text-xs text-muted-foreground">{letterSpacing.toFixed(2)} em</span>
                      </div>
                    </div>
                    <div className="pt-2">
                      <label className="text-sm font-medium">Text Background</label>
                      <div className="flex items-center gap-2 mt-2">
                        <Button variant={textBgEnabled ? 'default' : 'secondary'} size="sm" onClick={() => setTextBgEnabled(!textBgEnabled)}>
                          {textBgEnabled ? 'On' : 'Off'}
                        </Button>
                        <Input type="color" value={textBgColor} onChange={(e) => setTextBgColor(e.target.value)} className="h-10 w-16" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {(activeObject && ((activeObject as any).type === 'image')) && (
                <Card className="rounded-xl bg-muted/20 border shadow-sm">
                  <CardContent className="p-4 space-y-4">
                    <h3 className="font-semibold">Image Properties</h3>
                    <p className="text-sm text-muted-foreground">
                      Use the handles on the image to resize and rotate.
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-sm font-medium">Opacity</label>
                        <Slider value={[((activeObject as any).opacity ?? 1) as number]} min={0} max={1} step={0.01} onValueChange={(v) => { (activeObject as any).set('opacity', v[0]); fabricCanvas?.renderAll(); }} />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Flip</label>
                        <div className="flex gap-2">
                          <Button size="sm" variant="secondary" onClick={() => { (activeObject as any).set('flipX', !(activeObject as any).flipX); fabricCanvas?.renderAll(); }}>Flip X</Button>
                          <Button size="sm" variant="secondary" onClick={() => { (activeObject as any).set('flipY', !(activeObject as any).flipY); fabricCanvas?.renderAll(); }}>Flip Y</Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {(activeObject && (activeObject as any).type === 'group' && (activeObject as any as any).isArrow) && (
                <Card className="rounded-xl bg-muted/20 border shadow-sm">
                  <CardContent className="p-4 space-y-2">
                    <h3 className="font-semibold">Arrow Properties</h3>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="outline" size="sm" title="Left head" onClick={() => setArrowType('left')}>
                        <ArrowLeft className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm" title="Right head" onClick={() => setArrowType('right')}>
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm" title="Both heads" onClick={() => setArrowType('both')}>
                        <ArrowLeftRight className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm" title="No heads" onClick={() => setArrowType('none')}>
                        <Slash className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="flex items-center gap-2 pt-2">
                      <label className="text-sm text-muted-foreground">Rotate</label>
                      <Input
                        type="number"
                        min={-360}
                        max={360}
                        step={1}
                        className="w-24"
                        onChange={(e) => setArrowRotation(Number(e.target.value))}
                        placeholder="0°"
                      />
                    </div>
                  </CardContent>
                </Card>
              )}

              {!activeObject && (
                <Card className="rounded-xl bg-muted/20 border shadow-sm">
                  <CardContent className="p-4">
                    <h3 className="font-semibold">Canvas Properties</h3>
                    <p className="text-sm text-muted-foreground">
                      Select an object to edit its properties.
                    </p>
                  </CardContent>
                </Card>
              )}

              {(activeObject && ((activeObject as any).type === 'rect' || (activeObject as any).type === 'circle' || (activeObject as any).type === 'line' || ((activeObject as any).type === 'group' && (activeObject as any as any).isArrow))) && (
                <Card className="rounded-xl bg-muted/20 border shadow-sm">
                  <CardContent className="p-4 space-y-3">
                    <h3 className="font-semibold">Shape Properties</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-sm font-medium">Stroke</label>
                        <Input type="color" value={(activeObject as any).stroke || '#000000'} onChange={(e) => { (activeObject as any).set('stroke', e.target.value); fabricCanvas?.renderAll(); }} className="h-10" />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Thickness</label>
                        <Slider value={[((activeObject as any).strokeWidth ?? 2) as number]} min={1} max={20} step={1} onValueChange={(v) => { (activeObject as any).set('strokeWidth', v[0]); fabricCanvas?.renderAll(); }} />
                      </div>
                    </div>
                    {((activeObject as any).type !== 'line') && (
                      <div>
                        <label className="text-sm font-medium">Fill</label>
                        <Input type="color" value={(activeObject as any).fill || '#ffffff'} onChange={(e) => { (activeObject as any).set('fill', e.target.value); fabricCanvas?.renderAll(); }} className="h-10" />
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Elements moved into the top toolbar for decluttered sidebar */}
            </div>
          </ScrollArea>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 flex flex-col items-center justify-center p-8 bg-muted">
          <div className="bg-card rounded-lg shadow-lg overflow-hidden relative transform-none">
            <canvas
              ref={canvasRef}
              className="border border-input"
            />
          </div>

          <div className="p-4 relative w-[35vw]  overflow-x-auto flex flex-row grow gap-2">
            {selectedListing.images ? selectedListing.images.map((imgUrl: string, idx: number) => (
              <div className='relative w-[20vw] aspect-square' key={idx}>
                <button
                  key={idx}
                  className={`aspect-square border rounded flex items-center justify-center bg-gray-100 focus:outline-none`}
                  onClick={() => {
                    fabricCanvas.clear();
                    addImageFromUrl(imgUrl)
                  }}
                  type="button"
                >
                  <img
                    style={{
                      opacity: imageCanvasLoading ? 0.5 : 1,
                    }}
                    src={imgUrl}
                    alt={`Preview ${idx + 1}`}
                    className="object-cover w-full h-full"
                  />
                </button>
                {imageCanvasLoading && (
                  <div className="absolute bg-transparent top-[40%] left-[40%]">
                    <Loader2 className="w-6 h-6 animate-spin text-gray-600" />
                  </div>
                )}
                <button
                  disabled={imageCanvasLoading}
                  className={`absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition ${imageCanvasLoading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                  onClick={() => handleProductImageDelete(idx)}
                  type="button"
                  aria-label="Delete image"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )) : <></>}

            <label className="w-[20vw] aspect-square border rounded flex flex-col items-center justify-center bg-gray-100 cursor-pointer text-sm text-gray-500 hover:bg-gray-200">
              <input type="file" className="hidden" onChange={handleProductImageUpload} />
              <Plus className="w-6 h-6 mb-1" />
            </label>
          </div>
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />
    </div>
  );
};