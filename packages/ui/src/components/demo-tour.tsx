'use client';

import { driver, type DriveStep } from 'driver.js';
import 'driver.js/dist/driver.css';
import { Compass, ExternalLink, Play, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

type PortalKind = 'web' | 'staff' | 'admin';
type TourLang = 'th' | 'en';
type BiText = { th: string; en: string };

interface TourStepDef {
  element?: string;
  title: BiText;
  description: BiText;
  side?: 'top' | 'bottom' | 'left' | 'right';
}

interface TourFlow {
  id: string;
  label: BiText;
  desc: BiText;
  externalUrl?: string;
  steps?: TourStepDef[];
}

const LANG_KEY = 'musicgear_tour_lang';
const SEEN_PREFIX = 'musicgear_tour_seen_';

const PORTAL_URLS: Record<PortalKind, string> = {
  web: 'https://musicgear-demo-web.cafe-translate.workers.dev',
  staff: 'https://musicgear-demo-staff.cafe-translate.workers.dev',
  admin: 'https://musicgear-demo-admin.cafe-translate.workers.dev',
};

function getFlowsForPortal(portal: PortalKind): TourFlow[] {
  const portalSteps: Record<PortalKind, TourStepDef[]> = {
    web: [
      {
        element: 'header, nav',
        title: { th: 'ยินดีต้อนรับสู่ MusicGear Demo (หน้าร้าน)', en: 'Welcome to MusicGear Demo Storefront' },
        description: {
          th: 'แพลตฟอร์มอีคอมเมิร์ซเครื่องดนตรีแบบ Microservices 10 บริการบน Cloudflare Workers + NeonDB สาขา Demo แยกจากระบบจริง',
          en: '10-microservice music gear e-commerce running on Cloudflare Workers + isolated NeonDB Demo branches.',
        },
        side: 'bottom',
      },
      {
        element: 'main',
        title: { th: 'เลือกชมสินค้าและใส่ตะกร้าได้เลย', en: 'Browse Catalog & Add to Cart' },
        description: {
          th: 'ค้นหากีตาร์ คีย์บอร์ด และอุปกรณ์สตูดิโอ กดดูรายละเอียด เพิ่มลงตะกร้า และจำลองการสั่งซื้อได้ครบวงจร',
          en: 'Explore guitars, keyboards, and studio gear, view product details, add to cart, and test checkout.',
        },
        side: 'top',
      },
      {
        title: { th: 'สลับดู Staff & Admin Portal ได้เลย', en: 'Switch to Staff & Admin Portals' },
        description: {
          th: 'เปิดเมนูคู่มือทัวร์มุมขวาล่างได้ตลอดเวลาเพื่อสลับไปลองระบบพนักงานคลัง (Staff) และผู้ดูแลระบบ (Admin) ใน 1 คลิก',
          en: 'Use the Tour Guide menu at the bottom-right anytime to jump into the Staff and Admin demo portals.',
        },
      },
    ],
    staff: [
      {
        element: 'aside, nav, header',
        title: { th: 'MusicGear Demo — Staff Portal', en: 'MusicGear Demo — Staff Portal' },
        description: {
          th: 'พอร์ทัลสำหรับพนักงานหน้าร้านและคลังสินค้า จัดการสต็อก อัปเดตสถานะออเดอร์ และตรวจสอบสินค้าใกล้หมด',
          en: 'Staff operations portal for inventory tracking, order fulfillment, and low-stock alerts.',
        },
        side: 'right',
      },
      {
        element: 'main',
        title: { th: 'พื้นที่จัดการคลังและคำสั่งซื้อ', en: 'Inventory & Fulfillment Workspace' },
        description: {
          th: 'ข้อมูลทุกอย่างเชื่อมกับ Inventory Service และ Order Service บน NeonDB Demo แยกจากระบบจริง',
          en: 'Connected live to Inventory and Order microservices on isolated Demo NeonDB branches.',
        },
        side: 'top',
      },
    ],
    admin: [
      {
        element: 'aside, nav, header',
        title: { th: 'MusicGear Demo — Admin Portal', en: 'MusicGear Demo — Admin Portal' },
        description: {
          th: 'ศูนย์ควบคุมผู้ดูแลระบบ: จัดการแคตตาล็อกสินค้า ผู้ใช้งาน รายงานยอดขาย และการตั้งค่าทั้ง 10 Microservices',
          en: 'Admin command center: manage product catalog, users, sales analytics, and all 10 microservices.',
        },
        side: 'right',
      },
      {
        element: 'main',
        title: { th: 'แดชบอร์ดวิเคราะห์และจัดการระบบ', en: 'Analytics & System Management' },
        description: {
          th: 'ดูรายงานจาก Report Service และจัดการข้อมูลได้เต็มที่ในสภาพแวดล้อม Demo แยกจากระบบจริง',
          en: 'Inspect Report Service analytics and test admin actions safely in the isolated Demo environment.',
        },
        side: 'top',
      },
    ],
  };

  const flows: TourFlow[] = [
    {
      id: 'quick',
      label: {
        th: portal === 'web' ? 'ภาพรวมหน้าร้าน (Storefront)' : portal === 'staff' ? 'ภาพรวม Staff Portal' : 'ภาพรวม Admin Portal',
        en: portal === 'web' ? 'Storefront Quick Tour' : portal === 'staff' ? 'Staff Portal Tour' : 'Admin Portal Tour',
      },
      desc: { th: 'แนะนำโครงสร้างและฟีเจอร์เด่นของหน้านี้', en: 'Key highlights of this portal' },
      steps: portalSteps[portal],
    },
    {
      id: 'architecture',
      label: { th: 'สถาปัตยกรรม 10 Microservices', en: '10-Microservice Architecture' },
      desc: { th: 'ดูภาพรวม API Gateway + 8 ฐานข้อมูลแยก', en: 'API Gateway + 8 isolated NeonDB services' },
      steps: [
        {
          title: { th: 'API Gateway & Auth Service', en: 'API Gateway & Auth Service' },
          description: {
            th: 'ทุกคำขอผ่าน Cloudflare API Gateway และตรวจสอบสิทธิ์ด้วย Kinde OAuth / JWT ก่อนส่งต่อผ่าน Service Bindings',
            en: 'Requests route through Cloudflare API Gateway with Kinde OAuth/JWT and zero-latency Worker Service Bindings.',
          },
        },
        {
          title: { th: '8 Database-per-Service (NeonDB)', en: '8 Database-per-Service (NeonDB)' },
          description: {
            th: 'แยกฐานข้อมูลอิสระสำหรับ User, Product, Inventory, Cart, Order, Payment, Notification และ Report',
            en: 'Dedicated databases for User, Product, Inventory, Cart, Order, Payment, Notification, and Report services.',
          },
        },
      ],
    },
  ];

  if (portal !== 'web') {
    flows.push({
      id: 'go-web',
      label: { th: 'เปิดหน้าร้านลูกค้า (Storefront)', en: 'Open Customer Storefront' },
      desc: { th: 'สลับไปทดลองฝั่งลูกค้าและตะกร้าสินค้า', en: 'Switch to Customer Web Demo' },
      externalUrl: PORTAL_URLS.web,
    });
  }
  if (portal !== 'staff') {
    flows.push({
      id: 'go-staff',
      label: { th: 'เปิดระบบพนักงาน (Staff Portal)', en: 'Open Staff Portal' },
      desc: { th: 'สลับไปทดลองจัดการสต็อกและออเดอร์', en: 'Switch to Staff Operations Demo' },
      externalUrl: PORTAL_URLS.staff,
    });
  }
  if (portal !== 'admin') {
    flows.push({
      id: 'go-admin',
      label: { th: 'เปิดระบบแอดมิน (Admin Portal)', en: 'Open Admin Portal' },
      desc: { th: 'สลับไปทดลองแดชบอร์ดผู้ดูแลและรายงาน', en: 'Switch to Admin Dashboard Demo' },
      externalUrl: PORTAL_URLS.admin,
    });
  }

  return flows;
}

function getInitialLang(): TourLang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'th' || saved === 'en') return saved;
  } catch {}
  return typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('th')
    ? 'th'
    : 'en';
}

export function DemoTour({ portal }: { portal: PortalKind }) {
  const [lang, setLang] = useState<TourLang>(getInitialLang);
  const [menuOpen, setMenuOpen] = useState(false);
  const driverRef = useRef<ReturnType<typeof driver> | null>(null);
  const activeFlowRef = useRef<string | null>(null);
  const flows = getFlowsForPortal(portal);

  const startFlow = useCallback(
    (flowId: string, overrideLang?: TourLang, startIndex = 0) => {
      const flow = flows.find((f) => f.id === flowId) ?? flows[0];
      if (!flow) return;
      if (flow.externalUrl) {
        window.open(flow.externalUrl, '_blank', 'noopener,noreferrer');
        setMenuOpen(false);
        return;
      }

      const useLang = overrideLang ?? lang;
      if (driverRef.current) {
        driverRef.current.destroy();
        driverRef.current = null;
      }

      const steps: DriveStep[] = (flow.steps ?? [])
        .filter((s) => !s.element || document.querySelector(s.element))
        .map((s) => ({
          element: s.element,
          popover: {
            title: s.title[useLang],
            description: s.description[useLang],
            side: s.side ?? 'bottom',
            align: 'center',
          },
        }));

      if (steps.length === 0) return;

      activeFlowRef.current = flow.id;
      setMenuOpen(false);

      const d = driver({
        showProgress: true,
        animate: true,
        allowClose: true,
        overlayOpacity: 0.55,
        stagePadding: 6,
        nextBtnText: useLang === 'th' ? 'ถัดไป →' : 'Next →',
        prevBtnText: useLang === 'th' ? '← ย้อนกลับ' : '← Back',
        doneBtnText: useLang === 'th' ? 'เสร็จสิ้น' : 'Done',
        progressText: useLang === 'th' ? '{{current}} / {{total}}' : '{{current}} of {{total}}',
        steps,
        onDestroyed: () => {
          activeFlowRef.current = null;
          driverRef.current = null;
        },
      });

      driverRef.current = d;
      d.drive(Math.min(startIndex, steps.length - 1));
    },
    [flows, lang],
  );

  const toggleLang = (next: TourLang) => {
    setLang(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {}
    if (activeFlowRef.current && driverRef.current) {
      const idx = driverRef.current.getActiveIndex() ?? 0;
      startFlow(activeFlowRef.current, next, idx);
    }
  };

  useEffect(() => {
    const key = `${SEEN_PREFIX}${portal}`;
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('tour');
    let seen = false;
    try {
      seen = localStorage.getItem(key) === '1';
    } catch {}

    if (requested || !seen) {
      const timer = window.setTimeout(() => {
        try {
          localStorage.setItem(key, '1');
        } catch {}
        startFlow(requested || 'quick');
      }, 650);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [portal, startFlow]);

  useEffect(() => {
    return () => {
      driverRef.current?.destroy();
    };
  }, []);

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-2">
      {menuOpen && (
        <div className="w-72 rounded-2xl border border-amber-200 bg-white/95 p-3 shadow-2xl backdrop-blur-xl sm:w-80">
          <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-neutral-100 pb-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-900">
              <Compass className="h-4 w-4 text-amber-600" />
              <span>{lang === 'th' ? 'คู่มือทดลองใช้งาน (Demo)' : 'Interactive Demo Guide'}</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="flex rounded-full bg-neutral-100 p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => toggleLang('th')}
                  className={`cursor-pointer rounded-full px-2 py-0.5 transition-colors ${
                    lang === 'th' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-500'
                  }`}
                >
                  TH
                </button>
                <button
                  type="button"
                  onClick={() => toggleLang('en')}
                  className={`cursor-pointer rounded-full px-2 py-0.5 transition-colors ${
                    lang === 'en' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-500'
                  }`}
                >
                  EN
                </button>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close guide menu"
                className="cursor-pointer rounded-full p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            {flows.map((flow) => (
              <button
                key={flow.id}
                type="button"
                onClick={() => startFlow(flow.id)}
                className="flex w-full cursor-pointer items-start gap-2.5 rounded-xl border border-transparent px-2.5 py-2 text-left transition-colors hover:border-amber-200 hover:bg-amber-50"
              >
                {flow.externalUrl ? (
                  <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                ) : (
                  <Play className="mt-0.5 h-3.5 w-3.5 shrink-0 fill-amber-600 text-amber-600" />
                )}
                <div className="min-w-0">
                  <div className="text-xs font-bold text-neutral-900">{flow.label[lang]}</div>
                  <div className="text-[11px] text-neutral-500">{flow.desc[lang]}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setMenuOpen((o) => !o)}
        className="flex cursor-pointer items-center gap-1.5 rounded-full border border-amber-300 bg-white/95 px-3.5 py-2 text-xs font-bold text-amber-700 shadow-lg backdrop-blur-md transition-all hover:scale-[1.03] hover:bg-amber-600 hover:text-white active:scale-[0.98]"
      >
        <Compass className="h-4 w-4 shrink-0" />
        <span>{lang === 'th' ? 'คู่มือทัวร์' : 'Tour Guide'}</span>
        <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] uppercase text-amber-800">
          {lang}
        </span>
      </button>
    </div>
  );
}
