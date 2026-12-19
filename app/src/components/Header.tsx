"use client";
import Link from "next/link";
import { Icon } from "./Icon";

/** 학습 화면 위쪽: 뒤로 가기 + 제목 + 오른쪽 내용 */
export function Header({ back = "/map", sub, title, color = "var(--blue)", right }: { back?: string; sub: string; title: string; color?: string; right?: React.ReactNode }) {
  return (
    <div className="row">
      <Link href={back} className="iconbtn" aria-label="뒤로"><Icon name="back" /></Link>
      <div className="grow">
        <div className="small muted">{sub}</div>
        <h1 className="title" style={{ fontSize: 22, color }}>{title}</h1>
      </div>
      {right}
    </div>
  );
}
