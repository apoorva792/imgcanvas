import * as React from "react"

import { cn } from "@/lib/utils"

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, onInput, style, ...props }, ref) => {
    const innerRef = React.useRef<HTMLTextAreaElement>(null);
    // Allow forwarding ref
    React.useImperativeHandle(ref, () => innerRef.current as HTMLTextAreaElement);

    // Auto-resize handler
    const handleInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
      const target = e.currentTarget;
      target.style.height = 'auto';
      target.style.height = target.scrollHeight + 'px';
      if (onInput) onInput(e);
    };

    React.useEffect(() => {
      if (innerRef.current) {
        innerRef.current.style.height = 'auto';
        innerRef.current.style.height = innerRef.current.scrollHeight + 'px';
      }
    }, [props.value]);

    return (
      <textarea
        className={cn(
          "flex min-h-[40px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none whitespace-pre-wrap",
          className
        )}
        ref={innerRef}
        onInput={handleInput}
        style={{...style, overflowY: 'hidden'}}
        {...props}
      />
    )
  }
)
Textarea.displayName = "Textarea"

export { Textarea }
