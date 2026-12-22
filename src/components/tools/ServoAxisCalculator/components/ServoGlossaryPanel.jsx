"use client";

import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  AlertTriangle,
  BookOpen,
  Lightbulb,
  Search,
  Wrench,
} from "lucide-react";
import { MathRenderInline } from "@/components/MathRenderer";
import { SERVO_GLOSSARY } from "../utils/servoGlossaryData";

const CATEGORIES = [
  "Tất cả",
  "Encoder & Xung lệnh",
  "Cơ khí & Tỷ số truyền",
  "Động học & Đường cong",
  "Bảo vệ & Giới hạn",
];

export default function ServoGlossaryPanel() {
  const [selectedCategory, setSelectedCategory] = useState("Tất cả");
  const [query, setQuery] = useState("");

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SERVO_GLOSSARY.filter((item) => {
      const matchCat =
        selectedCategory === "Tất cả" || item.category === selectedCategory;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.enTerm.toLowerCase().includes(q) ||
        item.analogy.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q) ||
        item.mistake.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, query]);

  return (
    <div className="space-y-5">
      {/* Thanh tìm kiếm & Bộ lọc nhóm thuật ngữ */}
      <Card className="border-border shadow-sm">
        <CardContent className="space-y-4 pt-5">
          <div
            className="flex flex-col gap-3 md:flex-row md:items-center
              md:justify-between"
          >
            <div className="relative flex-1">
              <Search
                className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2
                  text-muted-foreground"
              />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm thuật ngữ (VD: PPR, CMX, Electronic Gear, S-Curve, Following Error, 3000, POT/NOT...)"
                className="pl-9 text-sm"
              />
            </div>
            <div className="shrink-0 text-xs text-muted-foreground sm:text-sm">
              Hiển thị <strong>{filteredItems.length}</strong> /{" "}
              {SERVO_GLOSSARY.length} thuật ngữ
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs
                  font-medium transition-all sm:text-sm ${
                    active
                      ? `border-primary bg-primary text-primary-foreground
                        shadow-xs`
                      : `border-border bg-muted/40 text-foreground
                        hover:bg-muted`
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Lưới thẻ giải nghĩa trực quan */}
      {filteredItems.length === 0 ? (
        <div
          className="rounded-2xl border border-border bg-card p-10 text-center
            text-sm text-muted-foreground"
        >
          Không tìm thấy thuật ngữ phù hợp với từ khóa &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredItems.map((item) => (
            <Card
              key={item.term}
              className="flex flex-col justify-between border-border shadow-sm"
            >
              <CardHeader className="space-y-2 pb-3">
                <div
                  className="flex flex-wrap items-center justify-between gap-2"
                >
                  <Badge variant="secondary" className="text-xs">
                    {item.category}
                  </Badge>
                  <code
                    className="rounded bg-muted px-2 py-0.5 font-mono text-xs
                      text-muted-foreground"
                  >
                    {item.enTerm}
                  </code>
                </div>
                <CardTitle
                  className="flex items-start gap-2 text-base leading-snug
                    sm:text-lg"
                >
                  <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <span>{item.term}</span>
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-3 text-sm">
                {/* Ví dụ liên tưởng đời thực dễ hình dung */}
                <div
                  className="flex items-start gap-2.5 rounded-xl border
                    border-blue-500/30 bg-blue-500/10 p-3"
                >
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
                  <div className="leading-relaxed">
                    <span
                      className="font-semibold text-blue-700 dark:text-blue-300"
                    >
                      Hình dung dễ hiểu:{" "}
                    </span>
                    <span className="text-foreground/90">{item.analogy}</span>
                  </div>
                </div>

                {/* Giải thích bản chất kỹ thuật */}
                <div className="space-y-1">
                  <div
                    className="flex items-center gap-1.5 font-semibold
                      text-foreground"
                  >
                    <Wrench className="h-4 w-4 text-muted-foreground" />
                    Bản chất kỹ thuật & Công thức:
                  </div>
                  <p
                    className="leading-relaxed whitespace-pre-line
                      text-muted-foreground"
                  >
                    <MathRenderInline text={item.explanation} />
                  </p>
                </div>

                {/* Lỗi thực tế hay mắc phải khi đi làm máy */}
                <div
                  className="flex items-start gap-2.5 rounded-xl border
                    border-amber-500/35 bg-amber-500/10 p-3"
                >
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-500"
                  />
                  <div className="text-xs leading-relaxed sm:text-sm">
                    <span
                      className="font-semibold text-amber-700
                        dark:text-amber-300"
                    >
                      Lỗi hay gặp ngoài thực tế:{" "}
                    </span>
                    <span className="text-foreground/90">
                      <MathRenderInline text={item.mistake} />
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
