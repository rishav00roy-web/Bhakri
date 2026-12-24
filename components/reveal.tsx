"use client";

import { useEffect, useRef } from "react";

type Props = {
  children: string;
  as?: "h1" | "h2" | "h3" | "p";
  /** Letters rise one by one in titles; whole words do in running text. */
  by?: "letter" | "word";
  className?: string;
  id?: string;
};

/** Text that rises into place the first time it is seen. Screen readers get the plain sentence. */
export function Reveal({ children, as: Tag = "p", by = "word", className = "", id }: Props) {
  const ref = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);

  useEffect(() => {
    const element = ref.current!;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.dataset.shown = "";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  let n = 0;
  return (
    <Tag ref={ref} id={id} className={`reveal ${className}`}>
      <span className="visually-hidden">{children}</span>
      <span aria-hidden="true">
        {children.split(" ").map((word, i) => (
          <span key={i}>
            {i > 0 && " "}
            <span className="mask">
              {(by === "letter" ? [...word] : [word]).map((part, j) => (
                <span key={j} style={{ "--n": n++ } as React.CSSProperties}>
                  {part}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </Tag>
  );
}

export function Diamond() {
  return <span className="diamond" aria-hidden="true" />;
}
