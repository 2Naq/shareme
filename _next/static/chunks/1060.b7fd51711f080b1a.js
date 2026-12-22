"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[1060],{9519:(e,t,a)=>{a.d(t,{AM:()=>c,Wv:()=>u,hl:()=>f});var r=a(95155);a(12115);var n=a(82208),i=a(34304),o=a(99447),s=a(91763),d=a(89279),l=a(97221);function c({...e}){return(0,r.jsx)(n.y,{"data-slot":"popover",...e})}function u({...e}){return(0,r.jsx)(i.W,{"data-slot":"popover-trigger",...e})}function f({className:e,align:t="center",alignOffset:a=0,side:n="bottom",sideOffset:i=4,...c}){return(0,r.jsx)(o.i,{children:(0,r.jsx)(s.U,{align:t,alignOffset:a,side:n,sideOffset:i,className:"isolate z-50",children:(0,r.jsx)(d.i,{"data-slot":"popover-content",className:(0,l.cn)(`z-50 flex w-72 origin-(--transform-origin) flex-col gap-2.5
            rounded-lg bg-popover p-2.5 text-sm text-popover-foreground
            shadow-md ring-1 ring-foreground/10 outline-hidden duration-100
            data-[side=bottom]:slide-in-from-top-2
            data-[side=inline-end]:slide-in-from-left-2
            data-[side=inline-start]:slide-in-from-right-2
            data-[side=left]:slide-in-from-right-2
            data-[side=right]:slide-in-from-left-2
            data-[side=top]:slide-in-from-bottom-2 data-open:animate-in
            data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out
            data-closed:fade-out-0 data-closed:zoom-out-95`,e),...c})})})}},23469:(e,t,a)=>{a.d(t,{E:()=>d});var r=a(40253),n=a(41537),i=a(18460),o=a(97221);let s=(0,i.F)("group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",{variants:{variant:{default:"bg-primary text-primary-foreground [a]:hover:bg-primary/80",secondary:"bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",destructive:"bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20",outline:"border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",ghost:"hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",link:"text-primary underline-offset-4 hover:underline"}},defaultVariants:{variant:"default"}});function d({className:e,variant:t="default",render:a,...i}){return(0,n.C)({defaultTagName:"span",props:(0,r.v6)({className:(0,o.cn)(s({variant:t}),e)},i),render:a,state:{slot:"badge",variant:t}})}},40167:(e,t,a)=>{a.d(t,{C:()=>i});var r=a(12115),n=a(66609);function i({timeout:e=2e3}={}){let[t,a]=(0,r.useState)(!1);return{isCopied:t,copyToClipboard:async(t,r="Đ\xe3 sao ch\xe9p v\xe0o clipboard!")=>{if(!navigator.clipboard?.writeText)return void n.oR.error("Tr\xecnh duyệt kh\xf4ng hỗ trợ sao ch\xe9p.");if(t)try{await navigator.clipboard.writeText(t),a(!0),n.oR.success(r),setTimeout(()=>{a(!1)},e)}catch(e){console.error("Copy failed",e),n.oR.error("Sao ch\xe9p thất bại!")}}}}},68383:(e,t,a)=>{a.d(t,{$:()=>u,F:()=>c});var r=a(95155);a(12115);var n=a(66484),i=a(15810),o=a(84588),s=a(66784),d=a(64084),l=a(97221);function c({className:e,children:t,...a}){return(0,r.jsxs)(n.V,{"data-slot":"scroll-area",className:(0,l.cn)("relative",e),...a,children:[(0,r.jsx)(i.B,{"data-slot":"scroll-area-viewport",className:"size-full rounded-[inherit] transition-[color,box-shadow]\n          outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50\n          focus-visible:outline-1",children:t}),(0,r.jsx)(u,{}),(0,r.jsx)(o.I,{})]})}function u({className:e,orientation:t="vertical",...a}){return(0,r.jsx)(s.V,{"data-slot":"scroll-area-scrollbar","data-orientation":t,orientation:t,className:(0,l.cn)(`flex touch-none p-px transition-colors select-none
        data-horizontal:h-2.5 data-horizontal:flex-col data-horizontal:border-t
        data-horizontal:border-t-transparent data-vertical:h-full
        data-vertical:w-2.5 data-vertical:border-l
        data-vertical:border-l-transparent`,e),...a,children:(0,r.jsx)(d.l,{"data-slot":"scroll-area-thumb",className:"relative flex-1 rounded-full bg-border"})})}},69032:(e,t,a)=>{a.d(t,{Cf:()=>x,Es:()=>h,L3:()=>j,c7:()=>b,lG:()=>p,rr:()=>w});var r=a(95155);a(12115);var n=a(71578),i=a(32949),o=a(45477),s=a(78436),d=a(52579),l=a(11975),c=a(31799),u=a(97221),f=a(49236),g=a(9005);function p({...e}){return(0,r.jsx)(n.D,{"data-slot":"dialog",...e})}function v({...e}){return(0,r.jsx)(i.Z,{"data-slot":"dialog-portal",...e})}function m({className:e,...t}){return(0,r.jsx)(o.X,{"data-slot":"dialog-overlay",className:(0,u.cn)(`fixed inset-0 isolate z-50 bg-black/10 duration-100
        supports-backdrop-filter:backdrop-blur-xs data-open:animate-in
        data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0`,e),...t})}function x({className:e,children:t,showCloseButton:a=!0,...n}){return(0,r.jsxs)(v,{children:[(0,r.jsx)(m,{}),(0,r.jsxs)(s.h,{"data-slot":"dialog-content",className:(0,u.cn)(`fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)]
          -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-popover p-4
          text-sm text-popover-foreground ring-1 ring-foreground/10 duration-100
          outline-none sm:max-w-sm data-open:animate-in data-open:fade-in-0
          data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0
          data-closed:zoom-out-95`,e),...n,children:[t,a&&(0,r.jsxs)(d.H,{"data-slot":"dialog-close",render:(0,r.jsx)(f.$,{variant:"ghost",className:"absolute top-2 right-2",size:"icon-sm"}),children:[(0,r.jsx)(g.A,{}),(0,r.jsx)("span",{className:"sr-only",children:"Close"})]})]})]})}function b({className:e,...t}){return(0,r.jsx)("div",{"data-slot":"dialog-header",className:(0,u.cn)("flex flex-col gap-2",e),...t})}function h({className:e,showCloseButton:t=!1,children:a,...n}){return(0,r.jsxs)("div",{"data-slot":"dialog-footer",className:(0,u.cn)(`-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-xl border-t
        bg-muted/50 p-4 sm:flex-row sm:justify-end`,e),...n,children:[a,t&&(0,r.jsx)(d.H,{render:(0,r.jsx)(f.$,{variant:"outline"}),children:"Close"})]})}function j({className:e,...t}){return(0,r.jsx)(l.L,{"data-slot":"dialog-title",className:(0,u.cn)("font-heading text-base leading-none font-medium",e),...t})}function w({className:e,...t}){return(0,r.jsx)(c.r,{"data-slot":"dialog-description",className:(0,u.cn)(`text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3
        *:[a]:hover:text-foreground`,e),...t})}},69072:(e,t,a)=>{a.d(t,{bq:()=>k,eb:()=>C,gC:()=>_,l6:()=>y,s3:()=>z,yv:()=>N});var r=a(95155);a(12115);var n=a(99455),i=a(77355),o=a(70943),s=a(50038),d=a(11699),l=a(29381),c=a(34181),u=a(70109),f=a(58585),g=a(73255),p=a(19766),v=a(18268),m=a(8651),x=a(40633),b=a(97221),h=a(12363),j=a(64577),w=a(94088);let y=n.H;function z({className:e,...t}){return(0,r.jsx)(i.s,{"data-slot":"select-group",className:(0,b.cn)("scroll-my-1 p-1",e),...t})}function N({className:e,...t}){return(0,r.jsx)(o.y,{"data-slot":"select-value",className:(0,b.cn)("flex flex-1 text-left",e),...t})}function k({className:e,size:t="default",children:a,...n}){return(0,r.jsxs)(s.b,{"data-slot":"select-trigger","data-size":t,className:(0,b.cn)(`flex w-fit items-center justify-between gap-1.5 rounded-lg border
        border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap
        transition-colors outline-none select-none focus-visible:border-ring
        focus-visible:ring-3 focus-visible:ring-ring/50
        disabled:cursor-not-allowed disabled:opacity-50
        aria-invalid:border-destructive aria-invalid:ring-3
        aria-invalid:ring-destructive/20 data-placeholder:text-muted-foreground
        data-[size=default]:h-8 data-[size=sm]:h-7
        data-[size=sm]:rounded-[min(var(--radius-md),10px)]
        *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex
        *:data-[slot=select-value]:items-center
        *:data-[slot=select-value]:gap-1.5 dark:bg-input/30
        dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50
        dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none
        [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`,e),...n,children:[a,(0,r.jsx)(d.w,{render:(0,r.jsx)(h.A,{className:"pointer-events-none size-4 text-muted-foreground"})})]})}function _({className:e,children:t,side:a="bottom",sideOffset:n=4,align:i="center",alignOffset:o=0,alignItemWithTrigger:s=!0,...d}){return(0,r.jsx)(l.V,{children:(0,r.jsx)(c.l,{side:a,sideOffset:n,align:i,alignOffset:o,alignItemWithTrigger:s,className:"isolate z-50",children:(0,r.jsxs)(u.t,{"data-slot":"select-content","data-align-trigger":s,className:(0,b.cn)(`relative isolate z-50 max-h-(--available-height)
            max-w-[calc(100vw-2rem)] min-w-(--anchor-width)
            origin-(--transform-origin) overflow-x-hidden overflow-y-auto
            overscroll-contain rounded-lg bg-popover p-2 text-popover-foreground
            shadow-md ring-1 ring-foreground/10 duration-100
            data-[align-trigger=true]:animate-none
            data-[side=bottom]:slide-in-from-top-2
            data-[side=inline-end]:slide-in-from-left-2
            data-[side=inline-start]:slide-in-from-right-2
            data-[side=left]:slide-in-from-right-2
            data-[side=right]:slide-in-from-left-2
            data-[side=top]:slide-in-from-bottom-2 data-open:animate-in
            data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out
            data-closed:fade-out-0 data-closed:zoom-out-95`,e),...d,children:[(0,r.jsx)(A,{}),(0,r.jsx)(f.B,{children:t}),(0,r.jsx)(T,{})]})})})}function C({className:e,children:t,...a}){return(0,r.jsxs)(g.e,{"data-slot":"select-item",className:(0,b.cn)(`relative flex w-full cursor-default items-center gap-1.5 rounded-md
        py-1 pr-8 pl-1.5 text-sm outline-hidden select-none focus:bg-accent
        focus:text-accent-foreground
        not-data-[variant=destructive]:focus:**:text-accent-foreground
        data-disabled:pointer-events-none data-disabled:opacity-50
        [&_svg]:pointer-events-none [&_svg]:shrink-0
        [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex
        *:[span]:last:items-center *:[span]:last:gap-2`,e),...a,children:[(0,r.jsx)(p.h,{className:"flex-1 gap-2 truncate",children:t}),(0,r.jsx)(v.h,{render:(0,r.jsx)("span",{className:"pointer-events-none absolute right-2 flex size-4\n              items-center justify-center"}),children:(0,r.jsx)(j.A,{className:"pointer-events-none"})})]})}function A({className:e,...t}){return(0,r.jsx)(m.w,{"data-slot":"select-scroll-up-button",className:(0,b.cn)(`top-0 z-10 flex w-full cursor-default items-center justify-center
        bg-popover py-1 [&_svg:not([class*='size-'])]:size-4`,e),...t,children:(0,r.jsx)(w.A,{})})}function T({className:e,...t}){return(0,r.jsx)(x.d,{"data-slot":"select-scroll-down-button",className:(0,b.cn)(`bottom-0 z-10 flex w-full cursor-default items-center justify-center
        bg-popover py-1 [&_svg:not([class*='size-'])]:size-4`,e),...t,children:(0,r.jsx)(h.A,{})})}},90473:(e,t,a)=>{a.d(t,{A:()=>i});var r=a(95155);a(12115);var n=a(97221);function i({children:e,maxWidth:t="max-w-5xl"}){return(0,r.jsxs)("div",{className:(0,n.cn)("mx-auto h-full p-4 md:p-8",t),children:[e,(0,r.jsx)("div",{className:"h-10 bg-transparent"})]})}},93772:(e,t,a)=>{a.d(t,{p:()=>o});var r=a(95155);a(12115);var n=a(31239),i=a(97221);function o({className:e,type:t,...a}){return(0,r.jsx)(n.p,{type:t,"data-slot":"input",className:(0,i.cn)(`h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5
        py-1 text-base transition-colors outline-none file:inline-flex file:h-6
        file:border-0 file:bg-transparent file:text-sm file:font-medium
        file:text-foreground placeholder:text-muted-foreground
        focus-visible:border-ring focus-visible:ring-3
        focus-visible:ring-ring/50 disabled:pointer-events-none
        disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50
        aria-invalid:border-destructive aria-invalid:ring-3
        aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30
        dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50
        dark:aria-invalid:ring-destructive/40`,e),...a})}}}]);