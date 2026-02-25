import { PropsWithChildren } from "react";

type CardProps = PropsWithChildren<{
  className?: string;
}>;

export function Card({ className, children }: CardProps) {
  return (
    <section
      className={`rounded-xl border border-line-1 bg-white shadow-custom-black ${className ?? ""}`.trim()}
    >
      {children}
    </section>
  );
}
