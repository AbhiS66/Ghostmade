"use client";
import { useState, type ReactNode } from "react";
import { Playground } from "./playground/Playground";
import { Press } from "./studio/Press";
import { Header, Hero } from "./studio/Hero";
import { Work } from "./studio/Work";
import { Pricing, FAQ, Footer } from "./studio/Sections";
import { Privacy } from "./studio/Modal";
import { useProject } from "./studio/useProject";

export default function Studio({ children }: { children: ReactNode }) {
  const [privacy,setPrivacy]=useState(false);
  const { start, setStyle, setPreview, toggle, extras, dialogs } = useProject();
  return <>
    <div id="top"/>
    <a className="skip" href="#main">Skip to content</a>
    <Header start={start} saved={extras.length}/>
    <main id="main">
      <Hero start={start} like={setStyle}/>
      <Work preview={setPreview}/>
      <Pricing start={start} preview={setPreview}/>
      {children}
      <Playground start={start} toggle={toggle} extras={extras}/>
      <Press/>
      <FAQ start={start}/>
    </main>
    <Footer start={start} privacy={()=>setPrivacy(true)}/>
    {privacy&&<Privacy close={()=>setPrivacy(false)}/>}
    {dialogs}
  </>
}
