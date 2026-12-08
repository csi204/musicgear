'use client';

import { driver, type DriveStep } from 'driver.js';
import 'driver.js/dist/driver.css';
import { Compass, ExternalLink, Play, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type PortalKind = 'web' | 'staff' | 'admin';
type PortalTab = 'all' | PortalKind;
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
  portal: PortalKind;
  route: string;
  label: BiText;
  desc: BiText;
  steps: TourStepDef[];
}

const LANG_KEY = 'musicgear_tour_lang';
const SEEN_PREFIX = 'musicgear_tour_seen_v2_';

const PORTAL_URLS: Record<PortalKind, string> = {
  web: 'https://musicgear-demo-web.cafe-translate.workers.dev',
  staff: 'https://musicgear-demo-staff.cafe-translate.workers.dev',
  admin: 'https://musicgear-demo-admin.cafe-translate.workers.dev',
};

const TABS: { id: PortalTab; label: BiText }[] = [
  { id: 'all', label: { th: 'ทั้งหมด', en: 'All' } },
  { id: 'web', label: { th: 'Storefront (6)', en: 'Storefront (6)' } },
  { id: 'staff', label: { th: 'Staff (6)', en: 'Staff (6)' } },
  { id: 'admin', label: { th: 'Admin (5)', en: 'Admin (5)' } },
];

const FLOWS: TourFlow[] = [
  // ── Storefront Web (6 flows) ──
  {
    id: 'web-home',
    portal: 'web',
    route: '/',
    label: { th: 'หน้าร้านเครื่องดนตรี (Storefront)', en: 'Storefront Home' },
    desc: { th: 'ภาพรวมหน้าร้าน สินค้าแนะนำ และ 10 Microservices', en: 'Featured gear & 10-microservice storefront' },
    steps: [
      {
        element: 'header, nav',
        title: { th: 'ยินดีต้อนรับสู่ MusicGear Demo', en: 'Welcome to MusicGear Demo' },
        description: {
          th: 'อีคอมเมิร์ซเครื่องดนตรีสถาปัตยกรรม 10 Microservices บน Cloudflare Workers + 8 ฐานข้อมูล NeonDB สาขา Demo แยกจากระบบจริง',
          en: '10-microservice music gear e-commerce on Cloudflare Workers + 8 isolated NeonDB Demo branches.',
        },
        side: 'bottom',
      },
      {
        element: 'main',
        title: { th: 'เลือกชมเครื่องดนตรีและสลับ Portal ได้ทันที', en: 'Explore Gear & Switch Portals' },
        description: {
          th: 'เลือกชมสินค้าตามระดับผู้เล่น หรือเปิดเมนูคู่มือมุมขวาล่างเพื่อกระโดดไปดูทุกหน้าของ Storefront, Staff และ Admin Portal',
          en: 'Browse gear by skill level or open the bottom-right guide to jump to any Storefront, Staff, or Admin feature.',
        },
        side: 'top',
      },
    ],
  },
  {
    id: 'web-products',
    portal: 'web',
    route: '/products',
    label: { th: 'แคตตาล็อกสินค้า & ตัวกรอง (Products)', en: 'Product Catalog & Filters' },
    desc: { th: 'กรองกีตาร์ คีย์บอร์ด กลอง และอุปกรณ์สตูดิโอตามสเปก/ราคา', en: 'Filter guitars, synths & studio gear by price/level' },
    steps: [
      {
        element: 'main',
        title: { th: 'แคตตาล็อกเครื่องดนตรี (Product Service)', en: 'Full Gear Catalog (Product Service)' },
        description: {
          th: 'ค้นหาและกรองสินค้าตามหมวดหมู่ แบรนด์ และระดับฝีมือผู้เล่น ดึงข้อมูลสดจาก Product Microservice',
          en: 'Search and filter by category, brand, and skill level — powered live by the Product microservice.',
        },
        side: 'top',
      },
    ],
  },
  {
    id: 'web-brands',
    portal: 'web',
    route: '/brands',
    label: { th: 'เลือกชมตามแบรนด์ดัง (Brands)', en: 'Shop by Brand' },
    desc: { th: 'รวมแบรนด์เครื่องดนตรีและอุปกรณ์เสียงชั้นนำ', en: 'Explore curated instrument & audio brands' },
    steps: [
      {
        element: 'main',
        title: { th: 'ศูนย์รวมแบรนด์เครื่องดนตรี', en: 'MusicGear Brands Directory' },
        description: {
          th: 'เลือกดูสินค้าแยกตามแบรนด์ชั้นนำ พร้อมลิงก์ตรงเข้าสู่รายการสินค้าของแบรนด์นั้นๆ',
          en: 'Browse instruments grouped by brand and jump straight to each brand’s catalog.',
        },
        side: 'top',
      },
    ],
  },
  {
    id: 'web-cart',
    portal: 'web',
    route: '/cart',
    label: { th: 'ตะกร้าสินค้า (Cart Service)', en: 'Shopping Cart' },
    desc: { th: 'ปรับจำนวน ตรวจสอบสต็อกเรียลไทม์ และคำนวณยอดรวม', en: 'Adjust quantities, verify stock & review totals' },
    steps: [
      {
        element: 'main',
        title: { th: 'ตะกร้าสินค้า (Cart Microservice)', en: 'Real-Time Shopping Cart' },
        description: {
          th: 'จัดการสินค้าในตะกร้า ตรวจสอบจำนวนคงเหลือกับ Inventory Service ก่อนส่งต่อไปหน้าชำระเงิน',
          en: 'Update item quantities and validate stock against Inventory Service before checkout.',
        },
        side: 'top',
      },
    ],
  },
  {
    id: 'web-checkout',
    portal: 'web',
    route: '/checkout',
    label: { th: 'สั่งซื้อ & ชำระเงิน (Checkout)', en: 'Checkout & Payment' },
    desc: { th: 'กรอกที่อยู่จัดส่งและจำลองการชำระเงินผ่าน Order/Payment Service', en: 'Shipping details & Order/Payment flow' },
    steps: [
      {
        element: 'main',
        title: { th: 'ขั้นตอนสั่งซื้อและชำระเงิน', en: 'Checkout & Payment Flow' },
        description: {
          th: 'เชื่อมการทำงานข้าม Order Service, Payment Service และ Notification Service บนฐานข้อมูล Demo แยกจากระบบจริง',
          en: 'Orchestrates Order, Payment, and Notification microservices safely on isolated Demo branches.',
        },
        side: 'top',
      },
    ],
  },
  {
    id: 'web-orders',
    portal: 'web',
    route: '/orders',
    label: { th: 'ติดตามคำสั่งซื้อของฉัน (Orders)', en: 'My Orders & History' },
    desc: { th: 'ดูสถานะจัดส่ง ประวัติการสั่งซื้อ และใบเสร็จ', en: 'Track order statuses & past purchases' },
    steps: [
      {
        element: 'main',
        title: { th: 'ประวัติและสถานะคำสั่งซื้อ', en: 'Order Tracking & History' },
        description: {
          th: 'ติดตามสถานะคำสั่งซื้อตั้งแต่ชำระเงินจนถึงจัดส่ง อัปเดตตรงกับฝั่ง Staff Portal',
          en: 'Track live order status from payment through Staff fulfillment and shipment.',
        },
        side: 'top',
      },
    ],
  },
  // ── Staff Portal (6 flows) ──
  {
    id: 'staff-dashboard',
    portal: 'staff',
    route: '/dashboard',
    label: { th: 'Staff: แดชบอร์ดปฏิบัติการคลัง', en: 'Staff: Operations Dashboard' },
    desc: { th: 'สรุปออเดอร์รอจัดส่งและแจ้งเตือนสินค้าใกล้หมด', en: 'Daily fulfillment queue & low-stock alerts' },
    steps: [
      {
        element: 'aside, nav, header',
        title: { th: 'เมนูพอร์ทัลพนักงาน (Staff Portal)', en: 'Staff Portal Navigation' },
        description: {
          th: 'จัดการสินค้า, คลังสต็อก, รับของเข้าคลัง, ออเดอร์ & พิมพ์ใบปะหน้า, ชุดเซ็ตสินค้า และรายงานประจำวัน',
          en: 'Access Products, Inventory, Stock Receiving, Orders & Print, Bundles, and Reports.',
        },
        side: 'right',
      },
      {
        element: 'main',
        title: { th: 'ภาพรวมงานคลังและคำสั่งซื้อ', en: 'Live Warehouse & Order Overview' },
        description: {
          th: 'ตรวจสอบสถานะสต็อกและคิวออเดอร์ที่รอแพ็กจัดส่งได้ทันทีจากแดชบอร์ดนี้',
          en: 'Monitor stock alerts and pending fulfillment orders in real time.',
        },
        side: 'top',
      },
    ],
  },
  {
    id: 'staff-products',
    portal: 'staff',
    route: '/dashboard/products',
    label: { th: 'Staff: รายการสินค้า & SKU', en: 'Staff: Product Directory' },
    desc: { th: 'ค้นหา SKU ราคาขาย และรายละเอียดสินค้าหน้าร้าน', en: 'Look up SKUs, prices & product specs' },
    steps: [
      {
        element: 'main',
        title: { th: 'ตรวจสอบแคตตาล็อกสินค้าฝั่งพนักงาน', en: 'Staff Product Lookup' },
        description: {
          th: 'ค้นหาข้อมูลสินค้า SKU และราคาขายเพื่อช่วยบริการลูกค้าหน้าร้านและตรวจสอบรายการสั่งซื้อ',
          en: 'Search SKUs, pricing, and specs to assist customers and verify orders.',
        },
        side: 'top',
      },
    ],
  },
  {
    id: 'staff-inventory',
    portal: 'staff',
    route: '/dashboard/inventory',
    label: { th: 'Staff: คลังสินค้า & สต็อกคงเหลือ', en: 'Staff: Inventory & Stock Levels' },
    desc: { th: 'ตรวจยอดสต็อกคงเหลือ สินค้าจอง และจุดสั่งซื้อซ้ำ', en: 'Track on-hand, reserved & low-stock SKUs' },
    steps: [
      {
        element: 'main',
        title: { th: 'จัดการคลังสินค้า (Inventory Service)', en: 'Inventory Control' },
        description: {
          th: 'ดูยอดสต็อกคงเหลือของเครื่องดนตรีทุกชิ้น พร้อมแจ้งเตือนรายการที่ต่ำกว่าจุดปลอดภัย',
          en: 'Inspect live stock quantities across all instruments with low-stock warnings.',
        },
        side: 'top',
      },
    ],
  },
  {
    id: 'staff-receive',
    portal: 'staff',
    route: '/dashboard/inventory/receive',
    label: { th: 'Staff: รับสินค้าเข้าคลัง (Receive)', en: 'Staff: Receive Incoming Stock' },
    desc: { th: 'บันทึกการรับล็อตสินค้าใหม่เข้าคลังเพื่อเพิ่มสต็อก', en: 'Log incoming shipments & restock inventory' },
    steps: [
      {
        element: 'main',
        title: { th: 'บันทึกรับสินค้าเข้าคลัง', en: 'Stock Receiving Workflow' },
        description: {
          th: 'เลือกสินค้าและกรอกจำนวนที่รับเข้าคลัง ระบบจะอัปเดตสต็อกขึ้นหน้าร้าน Storefront ทันที',
          en: 'Record incoming supplier deliveries to immediately update Storefront availability.',
        },
        side: 'top',
      },
    ],
  },
  {
    id: 'staff-orders',
    portal: 'staff',
    route: '/dashboard/orders',
    label: { th: 'Staff: จัดการออเดอร์ & พิมพ์ใบปะหน้า', en: 'Staff: Orders & Shipping Print' },
    desc: { th: 'อัปเดตสถานะแพ็กของ จัดส่ง และพิมพ์ใบปะหน้าพัสดุ', en: 'Process orders, update tracking & print labels' },
    steps: [
      {
        element: 'main',
        title: { th: 'คิวคำสั่งซื้อและพิมพ์ใบจัดส่ง', en: 'Order Fulfillment & Label Printing' },
        description: {
          th: 'ตรวจสอบคำสั่งซื้อจากลูกค้า กดเปลี่ยนสถานะเป็นกำลังจัดส่ง และเปิดหน้าพิมพ์ใบปะหน้าพัสดุได้ทันที',
          en: 'Review customer orders, update shipping statuses, and print dispatch labels.',
        },
        side: 'top',
      },
    ],
  },
  {
    id: 'staff-bundles',
    portal: 'staff',
    route: '/dashboard/bundles',
    label: { th: 'Staff: ชุดเซ็ตสินค้า (Bundles) & รายงาน', en: 'Staff: Bundles & Reports' },
    desc: { th: 'ตรวจสอบรายการชุดเซ็ตโปรโมชันและรายงานคลัง', en: 'View promotional gear bundles & staff reports' },
    steps: [
      {
        element: 'main',
        title: { th: 'ชุดเซ็ตเครื่องดนตรี (Bundles)', en: 'Instrument Bundles Overview' },
        description: {
          th: 'ดูองค์ประกอบของชุดเซ็ตเครื่องดนตรีที่ขายคู่กันเพื่อจัดเตรียมสต็อกและแพ็กสินค้าได้ครบชุด',
          en: 'Inspect multi-item gear bundles so staff can pick and pack complete sets accurately.',
        },
        side: 'top',
      },
    ],
  },
  // ── Admin Portal (5 flows) ──
  {
    id: 'admin-dashboard',
    portal: 'admin',
    route: '/dashboard',
    label: { th: 'Admin: แดชบอร์ดผู้บริหารระบบ', en: 'Admin: Executive Dashboard' },
    desc: { th: 'ภาพรวมยอดขาย ผู้ใช้ และสถานะทั้ง 10 Microservices', en: 'Global sales, users & 10-service KPIs' },
    steps: [
      {
        element: 'aside, nav, header',
        title: { th: 'ศูนย์ควบคุม Admin Portal', en: 'Admin Command Navigation' },
        description: {
          th: 'จัดการสินค้า, สร้าง Bundles, จัดการผู้ใช้งาน และวิเคราะห์รายงานยอดขาย/การเงิน/สต็อกได้ครบในที่เดียว',
          en: 'Manage Products, Bundles, Users, and Sales/Financial/Inventory Reports from one hub.',
        },
        side: 'right',
      },
      {
        element: 'main',
        title: { th: 'KPI ภาพรวมธุรกิจแบบเรียลไทม์', en: 'Live Business KPIs' },
        description: {
          th: 'รวมข้อมูลจาก Report Service และ Order Service บน NeonDB Demo แยกจากระบบจริง',
          en: 'Aggregated metrics from Report and Order services on isolated Demo NeonDB branches.',
        },
        side: 'top',
      },
    ],
  },
  {
    id: 'admin-products',
    portal: 'admin',
    route: '/dashboard/products',
    label: { th: 'Admin: จัดการ & เพิ่มสินค้าใหม่', en: 'Admin: Product CRUD Manager' },
    desc: { th: 'เพิ่ม แก้ไข ลบสินค้า ตั้งราคาและสเปกเครื่องดนตรี', en: 'Create, edit & delete catalog items' },
    steps: [
      {
        element: 'main',
        title: { th: 'จัดการแคตตาล็อกสินค้า (Admin CRUD)', en: 'Full Product Catalog CRUD' },
        description: {
          th: 'เพิ่มเครื่องดนตรีรุ่นใหม่ แก้ไขราคา สเปก และรูปภาพ ซึ่งจะซิงก์ไปแสดงบน Storefront ทันที',
          en: 'Create new instruments, edit pricing and specs — synced immediately to the Storefront.',
        },
        side: 'top',
      },
    ],
  },
  {
    id: 'admin-bundles',
    portal: 'admin',
    route: '/dashboard/bundles',
    label: { th: 'Admin: สร้างชุดเซ็ตโปรโมชัน (Bundles)', en: 'Admin: Bundle Builder' },
    desc: { th: 'จับคู่สินค้าหลายชิ้นเป็นชุดเซ็ตเริ่มต้นราคาพิเศษ', en: 'Combine instruments into discounted starter bundles' },
    steps: [
      {
        element: 'main',
        title: { th: 'ระบบจัดการชุดเซ็ตสินค้า (Bundle Builder)', en: 'Promotional Bundle Builder' },
        description: {
          th: 'จับคู่กีตาร์ + แอมป์ + สายแจ็คเป็นชุดเซ็ตลดราคา พร้อมกำหนดส่วนลดพิเศษสำหรับมือใหม่',
          en: 'Pair guitars, amps, and accessories into discounted starter bundles.',
        },
        side: 'top',
      },
    ],
  },
  {
    id: 'admin-users',
    portal: 'admin',
    route: '/dashboard/users',
    label: { th: 'Admin: จัดการผู้ใช้ & บทบาท (Users)', en: 'Admin: Users & Role Control' },
    desc: { th: 'ดูแลบัญชีลูกค้า พนักงาน และผู้ดูแลระบบ', en: 'Manage Customer, Staff & Admin accounts' },
    steps: [
      {
        element: 'main',
        title: { th: 'จัดการบัญชีผู้ใช้งาน (User Service)', en: 'User & Role Management' },
        description: {
          th: 'ตรวจสอบรายชื่อสมาชิกทั้งหมดและกำหนดสิทธิ์การเข้าถึงระหว่าง Storefront, Staff และ Admin Portal',
          en: 'Audit all registered members and manage role access across Storefront, Staff, and Admin.',
        },
        side: 'top',
      },
    ],
  },
  {
    id: 'admin-reports',
    portal: 'admin',
    route: '/dashboard/reports',
    label: { th: 'Admin: รายงานยอดขาย การเงิน & สต็อก', en: 'Admin: Sales, Finance & Stock Reports' },
    desc: { th: 'เจาะลึกรายงาน 3 มิติ (Sales / Financial / Inventory)', en: 'Deep-dive Sales, Financial & Inventory analytics' },
    steps: [
      {
        element: 'main',
        title: { th: 'ศูนย์รายงานวิเคราะห์ (Report Service)', en: 'Analytics & Reporting Hub' },
        description: {
          th: 'เลือกดูรายงานเจาะลึกได้ครบ 3 ด้าน: ยอดขาย (Sales), การเงิน (Financial) และมูลค่าคงคลัง (Inventory)',
          en: 'Explore 3 dedicated report views: Sales performance, Financial summaries, and Inventory valuation.',
        },
        side: 'top',
      },
    ],
  },
];

function getInitialLang(): TourLang {
  if (typeof window === 'undefined') return 'th';
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'th' || saved === 'en') return saved;
  } catch {}
  return typeof navigator !== 'undefined' &&
    typeof navigator.language === 'string' &&
    navigator.language.toLowerCase().startsWith('th')
    ? 'th'
    : 'en';
}

export function DemoTour({ portal }: { portal: PortalKind }) {
  const [lang, setLang] = useState<TourLang>('th');
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<PortalTab>(portal);
  const driverRef = useRef<ReturnType<typeof driver> | null>(null);
  const activeFlowRef = useRef<string | null>(null);

  useEffect(() => {
    setLang(getInitialLang());
  }, []);

  const visibleFlows = useMemo(
    () => (activeTab === 'all' ? FLOWS : FLOWS.filter((f) => f.portal === activeTab)),
    [activeTab],
  );

  const startFlow = useCallback(
    (flowId: string, overrideLang?: TourLang, startIndex = 0) => {
      const flow = FLOWS.find((f) => f.id === flowId) ?? FLOWS[0];
      if (!flow) return;

      if (flow.portal !== portal) {
        const target = `${PORTAL_URLS[flow.portal]}${flow.route}?tour=${encodeURIComponent(flow.id)}`;
        window.open(target, '_blank', 'noopener,noreferrer');
        setMenuOpen(false);
        return;
      }

      if (window.location.pathname !== flow.route) {
        window.location.href = `${flow.route}?tour=${encodeURIComponent(flow.id)}`;
        return;
      }

      const useLang = overrideLang ?? lang;
      if (driverRef.current) {
        driverRef.current.destroy();
        driverRef.current = null;
      }

      const steps: DriveStep[] = flow.steps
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
    [lang, portal],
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
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('tour');
    const matching = FLOWS.find((f) => f.portal === portal && f.route === window.location.pathname);
    const key = `${SEEN_PREFIX}${portal}_${matching?.id ?? 'home'}`;
    let seen = false;
    try {
      seen = localStorage.getItem(key) === '1';
    } catch {}

    if (requested || (!seen && matching)) {
      const timer = window.setTimeout(() => {
        try {
          localStorage.setItem(key, '1');
        } catch {}
        startFlow(requested || matching!.id);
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
        <div className="w-80 rounded-2xl border border-amber-200 bg-white/95 p-3 shadow-2xl backdrop-blur-xl sm:w-96">
          <div className="mb-2 flex items-center justify-between gap-2 border-b border-neutral-100 pb-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-900">
              <Compass className="h-4 w-4 text-amber-600" />
              <span>{lang === 'th' ? 'คู่มือทุกฟีเจอร์ (17 Flows)' : 'All Features Guide (17 Flows)'}</span>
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

          <div className="mb-2 flex gap-1 overflow-x-auto pb-0.5">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-amber-600 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                {tab.label[lang]}
              </button>
            ))}
          </div>

          <div className="max-h-64 space-y-1 overflow-y-auto pr-0.5">
            {visibleFlows.map((flow) => {
              const isExternal = flow.portal !== portal;
              return (
                <button
                  key={flow.id}
                  type="button"
                  onClick={() => startFlow(flow.id)}
                  className="flex w-full cursor-pointer items-start gap-2 rounded-xl border border-transparent px-2.5 py-2 text-left transition-colors hover:border-amber-200 hover:bg-amber-50"
                >
                  {isExternal ? (
                    <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  ) : (
                    <Play className="mt-0.5 h-3.5 w-3.5 shrink-0 fill-amber-600 text-amber-600" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="truncate text-xs font-bold text-neutral-900">{flow.label[lang]}</span>
                      <span className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-800">
                        {flow.portal}
                      </span>
                    </div>
                    <div className="text-[11px] text-neutral-500">{flow.desc[lang]}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setMenuOpen((o) => !o)}
        className="flex cursor-pointer items-center gap-1.5 rounded-full border border-amber-300 bg-white/95 px-3.5 py-2 text-xs font-bold text-amber-700 shadow-lg backdrop-blur-md transition-all hover:scale-[1.03] hover:bg-amber-600 hover:text-white active:scale-[0.98]"
      >
        <Compass className="h-4 w-4 shrink-0" />
        <span>{lang === 'th' ? 'คู่มือทุกฟีเจอร์' : 'Feature Guide'}</span>
        <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] uppercase text-amber-800">
          {lang}
        </span>
      </button>
    </div>
  );
}
