import { liquidMetalFragmentShader, ShaderMount } from "@paper-design/shaders";
import { Sparkles } from "lucide-react";
import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "../../lib/utils";

export interface LiquidMetalButtonProps {
  label?: string;
  onClick?: () => void;
  viewMode?: "text" | "icon";
  width?: number;
  height?: number;
  icon?: React.ReactNode;
  className?: string;
}

export function LiquidMetalButton({
  label = "Get Started",
  onClick,
  viewMode = "text",
  width,
  height,
  icon,
  className,
}: LiquidMetalButtonProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [ripples, setRipples] = useState<
    Array<{ x: number; y: number; id: number }>
  >([]);
  const shaderRef = useRef<HTMLDivElement>(null);
  const shaderMount = useRef<ShaderMount | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const rippleId = useRef(0);
  const isHoveredRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const staticShaderRef = useRef(false);

  const dimensions = useMemo(() => {
    if (viewMode === "icon") {
      const w = width ?? 46;
      const h = height ?? 46;
      return {
        width: w,
        height: h,
        innerWidth: w - 4,
        innerHeight: h - 4,
        shaderWidth: w,
        shaderHeight: h,
      };
    }
    const w = width ?? 142;
    const h = height ?? 46;
    return {
      width: w,
      height: h,
      innerWidth: w - 4,
      innerHeight: h - 4,
      shaderWidth: w,
      shaderHeight: h,
    };
  }, [viewMode, width, height]);

  useEffect(() => {
    const styleId = "shader-canvas-style-exploded";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.textContent = `
        .shader-container-exploded canvas {
          width: 100% !important;
          height: 100% !important;
          display: block !important;
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          border-radius: 100px !important;
        }
        @keyframes ripple-animation {
          0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 0.6;
          }
          100% {
            transform: translate(-50%, -50%) scale(4);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    staticShaderRef.current = reducedMotion;

    const loadShader = () => {
      try {
        if (shaderRef.current) {
          if (shaderMount.current) {
            shaderMount.current.dispose();
            shaderMount.current = null;
          }

          const mount = new ShaderMount(
            shaderRef.current,
            liquidMetalFragmentShader,
            {
              u_colorBack: [0, 0, 0, 0],
              u_colorTint: [0.92, 0.88, 1, 0.14],
              u_repetition: 4,
              u_softness: 0.5,
              u_shiftRed: 0.3,
              u_shiftBlue: 0.3,
              u_distortion: 0,
              u_contour: 0,
              u_angle: 45,
              u_scale: 8,
              u_shape: 0,
              u_offsetX: 0.1,
              u_offsetY: -0.1,
            },
            undefined,
            0,
            1800,
            1
          );
          shaderMount.current = mount;

          let isSoftwareWebGl = false;
          try {
            const gl = mount.canvasElement.getContext("webgl2");
            if (gl) {
              const debugExt = gl.getExtension("WEBGL_debug_renderer_info");
              const renderer = String(
                (debugExt
                  ? gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL)
                  : gl.getParameter(gl.RENDERER)) ?? ""
              );
              isSoftwareWebGl = /SwiftShader|llvmpipe|Software/i.test(renderer);
            }
          } catch {
            isSoftwareWebGl = false;
          }

          const shouldPauseShader = reducedMotion || isSoftwareWebGl;
          staticShaderRef.current = shouldPauseShader;
          if (!shouldPauseShader) {
            mount.setSpeed(0.6);
          }
        }
      } catch (error) {
        console.error("Failed to load liquid metal shader:", error);
      }
    };

    loadShader();

    return () => {
      for (const timerId of timersRef.current) {
        window.clearTimeout(timerId);
      }
      timersRef.current = [];

      if (shaderMount.current) {
        shaderMount.current.dispose();
        shaderMount.current = null;
      }
    };
  }, []);

  const handleMouseEnter = () => {
    isHoveredRef.current = true;
    setIsHovered(true);
    if (!staticShaderRef.current) {
      shaderMount.current?.setSpeed?.(1);
    }
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
    setIsHovered(false);
    setIsPressed(false);
    if (!staticShaderRef.current) {
      shaderMount.current?.setSpeed?.(0.6);
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!staticShaderRef.current && shaderMount.current?.setSpeed) {
      shaderMount.current.setSpeed(2.4);
      const speedTimer = window.setTimeout(() => {
        if (isHoveredRef.current) {
          shaderMount.current?.setSpeed?.(1);
        } else {
          shaderMount.current?.setSpeed?.(0.6);
        }
      }, 300);
      timersRef.current.push(speedTimer);
    }

    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const x = e.clientX > 0 ? e.clientX - rect.left : rect.width * 0.5;
      const y = e.clientY > 0 ? e.clientY - rect.top : rect.height * 0.5;
      const id = rippleId.current++;
      const ripple = { x, y, id };

      setRipples((prev) => [...prev, ripple]);
      const rippleTimer = window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 600);
      timersRef.current.push(rippleTimer);
    }

    onClick?.();
  };

  return (
    <div className={cn("relative inline-block shrink-0", className)}>
      <div
        style={{
          perspective: "1000px",
          perspectiveOrigin: "50% 50%",
        }}
      >
        <div
          style={{
            position: "relative",
            width: `${dimensions.width}px`,
            height: `${dimensions.height}px`,
            transformStyle: "preserve-3d",
            transition:
              "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease",
            transform: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              transformStyle: "preserve-3d",
              transition:
                "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, gap 0.4s ease",
              transform: "translateZ(20px)",
              zIndex: 30,
              pointerEvents: "none",
            }}
          >
            {viewMode === "icon" && (
              <Sparkles
                size={16}
                style={{
                  color: isHovered ? "#ffffff" : "#d4d4d8",
                  filter: "drop-shadow(0px 1px 2px rgba(0, 0, 0, 0.6))",
                  transition: "all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
                  transform: "scale(1)",
                }}
              />
            )}
            {viewMode === "text" && (
              <span
                className="inline-flex items-center gap-1.5"
                style={{
                  fontSize: "14px",
                  color: isHovered ? "#ffffff" : "#e4e4e7",
                  fontWeight: 500,
                  letterSpacing: "-0.01em",
                  textShadow: "0px 1px 2px rgba(0, 0, 0, 0.65)",
                  transition: "color 0.25s ease, transform 0.3s ease",
                  transform: "scale(1)",
                  whiteSpace: "nowrap",
                }}
              >
                <span>{label}</span>
                {icon}
              </span>
            )}
          </div>

          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              transformStyle: "preserve-3d",
              transition:
                "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease",
              transform: `translateZ(10px) ${isPressed ? "translateY(1px) scale(0.98)" : "translateY(0) scale(1)"}`,
              zIndex: 20,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                width: `${dimensions.innerWidth}px`,
                height: `${dimensions.innerHeight}px`,
                margin: "2px",
                borderRadius: "100px",
                background: "linear-gradient(180deg, #24212d 0%, #09080f 100%)",
                boxShadow: isPressed
                  ? "inset 0px 2px 4px rgba(0, 0, 0, 0.5), inset 0px 1px 2px rgba(0, 0, 0, 0.35)"
                  : "inset 0px 1px 1px rgba(255, 255, 255, 0.14)",
                transition:
                  "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, box-shadow 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            />
          </div>

          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              transformStyle: "preserve-3d",
              transition:
                "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease",
              transform: `translateZ(0px) ${isPressed ? "translateY(1px) scale(0.98)" : "translateY(0) scale(1)"}`,
              zIndex: 10,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                height: `${dimensions.height}px`,
                width: `${dimensions.width}px`,
                borderRadius: "100px",
                boxShadow: isPressed
                  ? "0px 0px 0px 1px rgba(255, 255, 255, 0.22), 0px 2px 4px 0px rgba(0, 0, 0, 0.4)"
                  : isHovered
                    ? "0px 0px 0px 1px rgba(255, 255, 255, 0.28), 0px 12px 24px -6px rgba(0, 0, 0, 0.55), 0px 4px 12px 0px rgba(168, 85, 247, 0.25)"
                    : "0px 0px 0px 1px rgba(255, 255, 255, 0.2), 0px 12px 28px -8px rgba(0, 0, 0, 0.6)",
                transition:
                  "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, box-shadow 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                background:
                  "linear-gradient(135deg, #52525b 0%, #e4e4e7 32%, #3f3f46 58%, #d4d4d8 84%, #52525b 100%)",
              }}
            >
              <div
                ref={shaderRef}
                className="shader-container-exploded"
                style={{
                  borderRadius: "100px",
                  overflow: "hidden",
                  position: "relative",
                  width: `${dimensions.shaderWidth}px`,
                  maxWidth: `${dimensions.shaderWidth}px`,
                  height: `${dimensions.shaderHeight}px`,
                  transition: "width 0.4s ease, height 0.4s ease",
                }}
              />
            </div>
          </div>

          <button
            ref={buttonRef}
            type="button"
            onClick={handleClick}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onMouseDown={() => setIsPressed(true)}
            onMouseUp={() => setIsPressed(false)}
            className="focus-visible:ring-2 focus-visible:ring-white/60"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              background: "transparent",
              border: "none",
              cursor: "pointer",
              outline: "none",
              zIndex: 40,
              transformStyle: "preserve-3d",
              transform: "translateZ(25px)",
              transition:
                "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease",
              overflow: "hidden",
              borderRadius: "100px",
            }}
            aria-label={label}
          >
            {ripples.map((ripple) => (
              <span
                key={ripple.id}
                style={{
                  position: "absolute",
                  left: `${ripple.x}px`,
                  top: `${ripple.y}px`,
                  width: "20px",
                  height: "20px",
                  borderRadius: "50%",
                  background:
                    "radial-gradient(circle, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0) 70%)",
                  pointerEvents: "none",
                  animation: "ripple-animation 0.6s ease-out",
                }}
              />
            ))}
          </button>
        </div>
      </div>
    </div>
  );
}
