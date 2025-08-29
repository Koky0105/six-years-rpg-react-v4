import React from "react";

export default function TypewriterText({
  text,
  speed = 18,
}: {
  text: string;
  speed?: number;
}) {
  const [shown, setShown] = React.useState("");
  React.useEffect(() => {
    let i = 0;
    const t = setInterval(() => {
      setShown((prev) => prev + text[i]);
      i++;
      if (i >= text.length) clearInterval(t);
    }, speed);
    return () => clearInterval(t);
  }, [text, speed]);
  return <div className="typewriter">{shown}</div>;
}
