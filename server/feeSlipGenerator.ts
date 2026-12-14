import { Resvg } from '@resvg/resvg-js';
import QRCode from 'qrcode';

export interface OfficialFeeSlipData {
  studentId: string;
  receiptNumber: string;
  issuedAt: string;
  fullName: string;
  fatherName: string;
  whatsapp: string;
  email: string;
  city: string;
  course: string;
  duration: string;
  mode: string;
  timing: string;
  monthlyFee?: number;
  totalFee: number;
  paidAmount: number;
  remainingFee: number;
  paymentMethod: string;
  paymentStatus: string;
  transactionId: string;
  senderAccount?: string;
  paymentDate: string;
  portalUrl: string;
  portalPassword?: string;
  driveReceiptUrl?: string;
  receiptSource?: 'google_drive' | 'upload_fallback';
}

export function escapeHtml(val: string): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(val: string): string {
  return escapeHtml(val);
}

function truncateText(val: string, maxLen: number): string {
  const clean = String(val ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(1, maxLen - 1))}…`;
}

function wrapLines(text: string, maxCharsPerLine: number, maxLines = 2): string[] {
  const words = String(text ?? '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (words.length === 0) return ['—'];
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word.slice(0, maxCharsPerLine);
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    const last = lines[maxLines - 1];
    lines[maxLines - 1] = truncateText(last, maxCharsPerLine);
  }
  return lines;
}

export async function generateOfficialFeeSlipPng(data: OfficialFeeSlipData): Promise<Buffer> {
  const qrPayload =
    `SkillAI Tech Institute Nankana | ID: ${data.studentId} | Receipt: ${data.receiptNumber} | ` +
    `Course: ${data.course} | Paid: PKR ${data.paidAmount} | Remaining: PKR ${data.remainingFee} | TID: ${data.transactionId}`;

  const qrDataUrl = await QRCode.toDataURL(qrPayload, {
    width: 180,
    margin: 1,
    color: {
      dark: '#040c1b',
      light: '#ffffff'
    }
  });

  const width = 1000;
  const height = 1400;

  const courseLines = wrapLines(data.course, 42, 2);
  const passwordDisplay = data.portalPassword ? data.portalPassword : 'Your chosen portal password';
  const remainingColor = data.remainingFee === 0 ? '#34d399' : '#fbbf24';
  const remainingBadgeText = data.remainingFee === 0 ? 'PAID IN FULL' : 'BALANCE REMAINING';
  const statusColor = data.paymentStatus.toLowerCase().includes('verified') ? '#34d399' : '#fbbf24';
  const portalUrlShort = truncateText(data.portalUrl || 'https://skillai.pk/#portal', 48);

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#030816"/>
      <stop offset="55%" stop-color="#071328"/>
      <stop offset="100%" stop-color="#040c1b"/>
    </linearGradient>
    <linearGradient id="headerGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#0a2548"/>
      <stop offset="55%" stop-color="#0d1f3d"/>
      <stop offset="100%" stop-color="#192338"/>
    </linearGradient>
    <linearGradient id="accentGold" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#22d3ee"/>
      <stop offset="50%" stop-color="#fbbf24"/>
      <stop offset="100%" stop-color="#34d399"/>
    </linearGradient>
  </defs>

  <!-- Canvas -->
  <rect width="${width}" height="${height}" fill="url(#bgGrad)"/>

  <!-- Outer Certificate Card -->
  <rect x="28" y="28" width="944" height="1344" rx="28" fill="#050e1f" stroke="#22d3ee" stroke-opacity="0.35" stroke-width="2"/>
  <rect x="38" y="38" width="924" height="1324" rx="22" fill="none" stroke="#fbbf24" stroke-opacity="0.18" stroke-width="1"/>

  <!-- Top Accent Bar -->
  <rect x="28" y="28" width="944" height="8" rx="4" fill="url(#accentGold)"/>

  <!-- Header Section -->
  <rect x="52" y="56" width="896" height="148" rx="20" fill="url(#headerGrad)" stroke="#1e3a5f" stroke-width="1.5"/>

  <!-- Brand Mark Circle -->
  <rect x="76" y="82" width="76" height="76" rx="18" fill="#030914" stroke="#22d3ee" stroke-width="2"/>
  <text x="114" y="130" text-anchor="middle" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="30" font-weight="bold" fill="#22d3ee">AI</text>

  <text x="172" y="106" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="28" font-weight="bold" fill="#ffffff">SKILLAI TECH INSTITUTE</text>
  <text x="172" y="132" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" font-weight="bold" fill="#22d3ee" letter-spacing="1.5">OFFICIAL FEE PAID SLIP &amp; ADMISSION WELCOME PASS</text>
  <text x="172" y="156" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="13" fill="#cbd5e1">Y/272 Housing Colony, Nankana Sahib · WhatsApp: 0301-4870303</text>

  <!-- Student ID & Receipt Pill -->
  <rect x="708" y="76" width="218" height="106" rx="14" fill="#030914" stroke="#fbbf24" stroke-opacity="0.55" stroke-width="1.5"/>
  <text x="817" y="99" text-anchor="middle" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11" font-weight="bold" fill="#94a3b8" letter-spacing="1">STUDENT ID</text>
  <text x="817" y="130" text-anchor="middle" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="26" font-weight="bold" fill="#fbbf24">${escapeXml(data.studentId)}</text>
  <text x="817" y="154" text-anchor="middle" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="11" fill="#22d3ee">Slip: ${escapeXml(truncateText(data.receiptNumber, 20))}</text>
  <text x="817" y="172" text-anchor="middle" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11" fill="#94a3b8">${escapeXml(truncateText(data.issuedAt, 24))}</text>

  <!-- Welcome Banner -->
  <rect x="52" y="220" width="896" height="86" rx="16" fill="#072226" stroke="#34d399" stroke-opacity="0.45" stroke-width="1.5"/>
  <text x="76" y="249" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="16" font-weight="bold" fill="#34d399">Welcome to SkillAI Tech Institute, ${escapeXml(truncateText(data.fullName, 36))}!</text>
  <text x="76" y="273" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="13.5" fill="#e2e8f0">Assalam o Alaikum! Your admission application &amp; fee receipt have been safely archived in our records.</text>
  <text x="76" y="294" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="12.5" fill="#a7f3d0">Below are your official fee summary, enrolled course details, and Student LMS Portal credentials.</text>

  <!-- Section 1: Student & Course Details -->
  <rect x="52" y="324" width="438" height="270" rx="18" fill="#081630" stroke="#1e3a5f" stroke-width="1.5"/>
  <text x="74" y="355" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="13" font-weight="bold" fill="#22d3ee" letter-spacing="1.2">STUDENT PROFILE</text>
  <line x1="74" y1="367" x2="468" y2="367" stroke="#1e293b" stroke-width="1"/>

  <text x="74" y="395" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11.5" fill="#94a3b8">Student Name</text>
  <text x="74" y="416" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="16" font-weight="bold" fill="#ffffff">${escapeXml(truncateText(data.fullName, 32))}</text>

  <text x="74" y="446" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11.5" fill="#94a3b8">Father's Name</text>
  <text x="74" y="466" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="15" font-weight="bold" fill="#e2e8f0">${escapeXml(truncateText(data.fatherName || '—', 32))}</text>

  <text x="74" y="496" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11.5" fill="#94a3b8">WhatsApp Number</text>
  <text x="74" y="516" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="14" font-weight="bold" fill="#34d399">${escapeXml(truncateText(data.whatsapp, 24))}</text>

  <text x="278" y="496" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11.5" fill="#94a3b8">City / Domicile</text>
  <text x="278" y="516" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" font-weight="bold" fill="#e2e8f0">${escapeXml(truncateText(data.city || 'Nankana Sahib', 18))}</text>

  <text x="74" y="546" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11.5" fill="#94a3b8">Email Address</text>
  <text x="74" y="566" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="13.5" font-weight="bold" fill="#cbd5e1">${escapeXml(truncateText(data.email, 40))}</text>

  <!-- Right Card: Course Details -->
  <rect x="510" y="324" width="438" height="270" rx="18" fill="#081630" stroke="#1e3a5f" stroke-width="1.5"/>
  <text x="532" y="355" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="13" font-weight="bold" fill="#fbbf24" letter-spacing="1.2">ENROLLED COURSE DETAILS</text>
  <line x1="532" y1="367" x2="926" y2="367" stroke="#1e293b" stroke-width="1"/>

  <text x="532" y="395" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11.5" fill="#94a3b8">Selected Course / Program</text>
  <text x="532" y="418" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="16" font-weight="bold" fill="#ffffff">${escapeXml(courseLines[0])}</text>
  ${courseLines[1] ? `<text x="532" y="440" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="15.5" font-weight="bold" fill="#ffffff">${escapeXml(courseLines[1])}</text>` : ''}

  <text x="532" y="472" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11.5" fill="#94a3b8">Course Duration</text>
  <text x="532" y="492" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14.5" font-weight="bold" fill="#22d3ee">${escapeXml(truncateText(data.duration || 'Standard Track', 24))}</text>

  <text x="732" y="472" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11.5" fill="#94a3b8">Monthly Rate</text>
  <text x="732" y="492" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="14.5" font-weight="bold" fill="#fbbf24">${data.monthlyFee && data.monthlyFee > 0 ? `PKR ${data.monthlyFee.toLocaleString()}/mo` : `PKR ${data.totalFee.toLocaleString()}`}</text>

  <text x="532" y="522" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11.5" fill="#94a3b8">Learning Mode</text>
  <text x="532" y="542" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="13.5" font-weight="bold" fill="#e2e8f0">${escapeXml(truncateText(data.mode, 36))}</text>

  <text x="532" y="568" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11.5" fill="#94a3b8">Batch Timing: <tspan font-weight="bold" fill="#cbd5e1">${escapeXml(truncateText(data.timing, 32))}</tspan></text>

  <!-- Section 2: Financial Fee Calculation Card -->
  <rect x="52" y="612" width="896" height="296" rx="20" fill="#061226" stroke="#fbbf24" stroke-opacity="0.4" stroke-width="1.5"/>
  <text x="76" y="644" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="13.5" font-weight="bold" fill="#fbbf24" letter-spacing="1.2">OFFICIAL FEE SUMMARY &amp; PAYMENT LEDGER</text>

  <!-- Status Badge -->
  <rect x="720" y="625" width="204" height="28" rx="14" fill="#030914" stroke="${statusColor}" stroke-width="1.2"/>
  <text x="822" y="643" text-anchor="middle" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11.5" font-weight="bold" fill="${statusColor}">${escapeXml(truncateText(data.paymentStatus.toUpperCase(), 24))}</text>

  <!-- 3 Financial KPI Boxes -->
  <rect x="76" y="666" width="270" height="108" rx="14" fill="#030914" stroke="#1e293b" stroke-width="1.5"/>
  <text x="94" y="694" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="12" font-weight="bold" fill="#94a3b8">TOTAL COURSE FEE</text>
  <text x="94" y="732" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="26" font-weight="bold" fill="#ffffff">PKR ${data.totalFee.toLocaleString()}</text>
  <text x="94" y="756" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11" fill="#64748b">${escapeXml(truncateText(data.duration || 'Full Course Package', 30))}</text>

  <rect x="365" y="666" width="270" height="108" rx="14" fill="#041c1a" stroke="#34d399" stroke-opacity="0.55" stroke-width="1.5"/>
  <text x="383" y="694" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="12" font-weight="bold" fill="#6ee7b7">PAID AMOUNT (RECEIVED)</text>
  <text x="383" y="732" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="26" font-weight="bold" fill="#34d399">- PKR ${data.paidAmount.toLocaleString()}</text>
  <text x="383" y="756" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11" fill="#a7f3d0">Deducted from total course fee</text>

  <rect x="654" y="666" width="270" height="108" rx="14" fill="#171204" stroke="${remainingColor}" stroke-opacity="0.6" stroke-width="1.5"/>
  <text x="672" y="694" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="12" font-weight="bold" fill="${remainingColor}">${remainingBadgeText}</text>
  <text x="672" y="732" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="26" font-weight="bold" fill="${remainingColor}">PKR ${data.remainingFee.toLocaleString()}</text>
  <text x="672" y="756" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11" fill="#cbd5e1">Total (${data.totalFee.toLocaleString()}) - Paid (${data.paidAmount.toLocaleString()})</text>

  <!-- Transaction Metadata Row -->
  <rect x="76" y="792" width="848" height="94" rx="14" fill="#030914" stroke="#1e293b" stroke-width="1"/>
  <text x="96" y="820" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11.5" fill="#94a3b8">Payment Method</text>
  <text x="96" y="844" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14.5" font-weight="bold" fill="#ffffff">${escapeXml(truncateText(data.paymentMethod, 22))}</text>

  <text x="310" y="820" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11.5" fill="#94a3b8">Transaction ID (TID)</text>
  <text x="310" y="844" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="14.5" font-weight="bold" fill="#22d3ee">${escapeXml(truncateText(data.transactionId, 24))}</text>

  <text x="568" y="820" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11.5" fill="#94a3b8">Sender Account</text>
  <text x="568" y="844" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" font-weight="bold" fill="#e2e8f0">${escapeXml(truncateText(data.senderAccount || '—', 20))}</text>

  <text x="772" y="820" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11.5" fill="#94a3b8">Payment Date</text>
  <text x="772" y="844" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="14" font-weight="bold" fill="#fbbf24">${escapeXml(truncateText(data.paymentDate, 16))}</text>

  <text x="96" y="872" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11" fill="#64748b">Archive: Fee proof stored in SkillAI Google Drive (${data.receiptSource === 'google_drive' ? 'Fetched &amp; Verified from Google Drive' : 'Verified Upload Archive'})</text>

  <!-- Section 3: Student Portal Login Credentials -->
  <rect x="52" y="926" width="896" height="218" rx="20" fill="#071a33" stroke="#22d3ee" stroke-opacity="0.6" stroke-width="1.5"/>
  <text x="76" y="958" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="13.5" font-weight="bold" fill="#22d3ee" letter-spacing="1.2">STUDENT LMS PORTAL LOGIN CREDENTIALS</text>
  <text x="76" y="982" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="12.5" fill="#cbd5e1">Use these private credentials to sign in to your Student Portal once Admin verification completes:</text>

  <rect x="76" y="1000" width="848" height="118" rx="14" fill="#030914" stroke="#1e3a5f" stroke-width="1.2"/>

  <text x="98" y="1028" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11.5" fill="#94a3b8">Portal URL</text>
  <text x="98" y="1050" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="13.5" font-weight="bold" fill="#22d3ee">${escapeXml(portalUrlShort)}</text>

  <text x="98" y="1082" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11.5" fill="#94a3b8">Student ID / Login Email</text>
  <text x="98" y="1104" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="14" font-weight="bold" fill="#ffffff">${escapeXml(data.studentId)}  |  ${escapeXml(truncateText(data.email, 32))}</text>

  <line x1="560" y1="1014" x2="560" y2="1104" stroke="#1e293b" stroke-width="1"/>
  <text x="586" y="1034" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11.5" fill="#94a3b8">Portal Password</text>
  <text x="586" y="1064" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="18" font-weight="bold" fill="#fbbf24">${escapeXml(truncateText(passwordDisplay, 28))}</text>
  <text x="586" y="1094" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11" fill="#6ee7b7">Keep these credentials private &amp; secure</text>

  <!-- Section 4: Footer, QR Verification & Stamp -->
  <rect x="52" y="1162" width="896" height="176" rx="20" fill="#040c1b" stroke="#1e293b" stroke-width="1.5"/>

  <!-- QR Box -->
  <rect x="74" y="1182" width="136" height="136" rx="14" fill="#ffffff"/>
  <image href="${qrDataUrl}" x="82" y="1190" width="120" height="120"/>

  <!-- Official Notes -->
  <text x="234" y="1208" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="14" font-weight="bold" fill="#ffffff">Official Computer-Generated Fee Slip</text>
  <text x="234" y="1234" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="12.5" fill="#cbd5e1">• Scan the QR code or verify Student ID ${escapeXml(data.studentId)} inside the SkillAI Portal.</text>
  <text x="234" y="1257" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="12.5" fill="#cbd5e1">• Your original payment receipt is attached with this dispatch for your permanent record.</text>
  <text x="234" y="1280" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="12.5" fill="#cbd5e1">• Support Desk: WhatsApp 0301-4870303 · skillaitechinstitute@gmail.com</text>
  <text x="234" y="1308" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11.5" font-weight="bold" fill="#22d3ee">SkillAI Tech Institute Nankana — Building AI Engineers &amp; Automation Builders</text>

  <!-- Official Stamp -->
  <g transform="translate(834, 1250)">
    <circle cx="0" cy="0" r="64" fill="#071a33" fill-opacity="0.7" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="6 4"/>
    <circle cx="0" cy="0" r="52" fill="none" stroke="#22d3ee" stroke-opacity="0.6" stroke-width="1"/>
    <text x="0" y="-12" text-anchor="middle" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="11" font-weight="bold" fill="#fbbf24" letter-spacing="1.2">SKILLAI TECH</text>
    <text x="0" y="6" text-anchor="middle" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="13" font-weight="bold" fill="#34d399">FEE RECORDED</text>
    <text x="0" y="24" text-anchor="middle" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="10" fill="#94a3b8">${escapeXml(data.studentId)}</text>
  </g>
</svg>`;

  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1000 },
    font: {
      loadSystemFonts: true,
      sansSerifFamily: 'Liberation Sans',
      monospaceFamily: 'JetBrains Mono',
      defaultFontFamily: 'Liberation Sans'
    }
  });

  return resvg.render().asPng();
}

export function buildWhatsAppSlipCaption(data: OfficialFeeSlipData): string {
  const remainingNote =
    data.remainingFee === 0
      ? '*PKR 0 (Paid in Full)*'
      : `*PKR ${data.remainingFee.toLocaleString()}*`;

  const lines = [
    `🎓 *Welcome to SkillAI Tech Institute, ${data.fullName}!*`,
    `Assalam o Alaikum! Aap ka online admission aur fee payment proof safely receive aur Google Drive par archive ho gaya hai. Aap ki Official Fee Paid Slip upar attach hai aur original receipt next message mein send ki ja rahi hai.`,
    ``,
    `📋 *Student & Course Details*`,
    `• *Student ID:* ${data.studentId}`,
    `• *Receipt No:* ${data.receiptNumber}`,
    `• *Student Name:* ${data.fullName}`,
    `• *Father Name:* ${data.fatherName}`,
    `• *Course:* ${data.course}`,
    `• *Duration:* ${data.duration || 'Standard Track'}`,
    `• *Mode:* ${data.mode}`,
    `• *Batch Timing:* ${data.timing}`,
    ``,
    `💳 *Official Fee Breakdown*`,
    ...(data.monthlyFee && data.monthlyFee > 0
      ? [`• *Monthly Fee Rate:* PKR ${data.monthlyFee.toLocaleString()} / month`]
      : []),
    `• *Total Course Fee:* PKR ${data.totalFee.toLocaleString()}`,
    `• *Paid Amount:* - PKR ${data.paidAmount.toLocaleString()}`,
    `• *Remaining Balance:* ${remainingNote}`,
    `• *Payment Method:* ${data.paymentMethod}`,
    `• *Transaction ID (TID):* ${data.transactionId}`,
    `• *Payment Status:* ${data.paymentStatus}`,
    ``,
    `🔐 *Student Portal (LMS) Login Credentials*`,
    `• *Portal Link:* ${data.portalUrl}`,
    `• *Login ID:* ${data.studentId} (or ${data.email})`,
    `• *Password:* ${data.portalPassword || '(Your chosen portal password)'}`,
    `_Note: Admin payment verify karte hi aap ka Student Portal login active ho jayega._`,
    ...(data.driveReceiptUrl ? [``, `📂 *Google Drive Receipt:* ${data.driveReceiptUrl}`] : []),
    ``,
    `📞 *Help & Support:* 0301-4870303 · Y/272 Housing Colony, Nankana Sahib`
  ];

  return lines.join('\n');
}

export function buildStudentWelcomePlainText(data: OfficialFeeSlipData): string {
  return [
    `Assalam o Alaikum ${data.fullName},`,
    ``,
    `Welcome to SkillAI Tech Institute Nankana!`,
    `Aap ki online admission application aur fee payment proof receive ho chuki hai aur Google Drive mein archive kar di gayi hai.`,
    `Aap ki Official Branded Fee Paid Slip aur original Google Drive fee receipt is email ke sath attach hain.`,
    ``,
    `--- STUDENT & COURSE DETAILS ---`,
    `Student ID: ${data.studentId}`,
    `Receipt No: ${data.receiptNumber}`,
    `Full Name: ${data.fullName}`,
    `Father's Name: ${data.fatherName}`,
    `Course: ${data.course}`,
    `Duration: ${data.duration || 'Standard Track'}`,
    `Mode: ${data.mode}`,
    `Batch Timing: ${data.timing}`,
    ``,
    `--- FEE CALCULATION BREAKDOWN ---`,
    ...(data.monthlyFee && data.monthlyFee > 0
      ? [`Monthly Fee Rate: PKR ${data.monthlyFee.toLocaleString()} / month`]
      : []),
    `Total Course Fee: PKR ${data.totalFee.toLocaleString()}`,
    `Paid Amount: PKR ${data.paidAmount.toLocaleString()}`,
    `Remaining Fee: PKR ${data.remainingFee.toLocaleString()}`,
    `Payment Method: ${data.paymentMethod}`,
    `Transaction ID (TID): ${data.transactionId}`,
    `Payment Date: ${data.paymentDate}`,
    `Status: ${data.paymentStatus}`,
    ``,
    `--- STUDENT PORTAL LOGIN CREDENTIALS ---`,
    `Portal URL: ${data.portalUrl}`,
    `Student ID / Email: ${data.studentId} / ${data.email}`,
    `Password: ${data.portalPassword || 'Your chosen portal password'}`,
    `Note: Admin aap ki fee receipt verify kar raha hai — verify hote hi aap apni Student ID ya email aur password se login kar sakenge.`,
    ...(data.driveReceiptUrl ? [``, `Google Drive Receipt Link: ${data.driveReceiptUrl}`] : []),
    ``,
    `SkillAI Tech Institute, Y/272 Housing Colony, Nankana Sahib`,
    `WhatsApp Support: 0301-4870303`
  ].join('\n');
}

export function buildStudentWelcomeEmailHtml(
  data: OfficialFeeSlipData,
  opts: { hasSlipAttachment: boolean; hasReceiptAttachment: boolean }
): string {
  const safeName = escapeHtml(data.fullName);
  const safeFather = escapeHtml(data.fatherName || '—');
  const safeStudentId = escapeHtml(data.studentId);
  const safeReceiptNo = escapeHtml(data.receiptNumber);
  const safeCourse = escapeHtml(data.course);
  const safeDuration = escapeHtml(data.duration || 'Standard Track');
  const safeMode = escapeHtml(data.mode);
  const safeTiming = escapeHtml(data.timing);
  const safeMethod = escapeHtml(data.paymentMethod);
  const safeTid = escapeHtml(data.transactionId);
  const safeDate = escapeHtml(data.paymentDate);
  const safeStatus = escapeHtml(data.paymentStatus);
  const safeEmail = escapeHtml(data.email);
  const safePortalUrl = escapeHtml(data.portalUrl);
  const safePassword = escapeHtml(data.portalPassword || 'Your chosen portal password');
  const safeDriveUrl = data.driveReceiptUrl ? escapeHtml(data.driveReceiptUrl) : '';

  const remainingColor = data.remainingFee === 0 ? '#34d399' : '#fbbf24';

  return `
  <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:650px;margin:0 auto;padding:24px;background:#030816;color:#e2e8f0;border-radius:18px;border:1px solid #1e3a5f;">
    <div style="background:linear-gradient(90deg,#08203e,#0c1e38);padding:20px 24px;border-radius:14px;border:1px solid #22d3ee40;margin-bottom:18px;">
      <p style="margin:0 0 6px 0;font-size:11px;font-weight:bold;letter-spacing:1.4px;color:#22d3ee;text-transform:uppercase;">
        SkillAI Tech Institute Nankana · Official Fee Slip
      </p>
      <h1 style="margin:0;font-size:22px;color:#ffffff;">Welcome, ${safeName}!</h1>
      <p style="margin:8px 0 0 0;font-size:13px;color:#cbd5e1;line-height:1.5;">
        Assalam o Alaikum! Aap ki admission application aur fee payment proof safely receive ho chuki hai.
        Aap ki <strong>Official Fee Paid Slip</strong> ${opts.hasReceiptAttachment ? 'aur <strong>Google Drive Fee Receipt</strong> ' : ''}is email ke sath attach hai.
      </p>
    </div>

    <div style="background:#071328;padding:16px 20px;border-radius:14px;border:1px solid #1e293b;margin-bottom:16px;">
      <table style="width:100%;border-collapse:collapse;font-size:13px;color:#e2e8f0;">
        <tr>
          <td style="padding:5px 0;color:#94a3b8;">Student ID</td>
          <td style="padding:5px 0;font-weight:bold;color:#fbbf24;text-align:right;font-family:monospace;">${safeStudentId}</td>
        </tr>
        <tr>
          <td style="padding:5px 0;color:#94a3b8;">Receipt Number</td>
          <td style="padding:5px 0;font-weight:bold;color:#22d3ee;text-align:right;font-family:monospace;">${safeReceiptNo}</td>
        </tr>
        <tr>
          <td style="padding:5px 0;color:#94a3b8;">Father's Name</td>
          <td style="padding:5px 0;font-weight:bold;text-align:right;">${safeFather}</td>
        </tr>
        <tr>
          <td style="padding:5px 0;color:#94a3b8;">Selected Course</td>
          <td style="padding:5px 0;font-weight:bold;color:#ffffff;text-align:right;">${safeCourse}</td>
        </tr>
        <tr>
          <td style="padding:5px 0;color:#94a3b8;">Duration &amp; Mode</td>
          <td style="padding:5px 0;text-align:right;">${safeDuration} · ${safeMode}</td>
        </tr>
        <tr>
          <td style="padding:5px 0;color:#94a3b8;">Batch Timing</td>
          <td style="padding:5px 0;text-align:right;">${safeTiming}</td>
        </tr>
      </table>
    </div>

    <div style="background:#071a26;padding:16px 20px;border-radius:14px;border:1px solid #fbbf2455;margin-bottom:16px;">
      <h3 style="margin:0 0 10px 0;font-size:14px;color:#fbbf24;text-transform:uppercase;letter-spacing:1px;">
        Fee Calculation Breakdown (${safeStatus})
      </h3>
      <table style="width:100%;border-collapse:collapse;font-size:13.5px;color:#e2e8f0;">
        ${data.monthlyFee && data.monthlyFee > 0 ? `
        <tr>
          <td style="padding:5px 0;color:#94a3b8;">Monthly Rate</td>
          <td style="padding:5px 0;text-align:right;font-family:monospace;">PKR ${data.monthlyFee.toLocaleString()} / month</td>
        </tr>` : ''}
        <tr>
          <td style="padding:5px 0;color:#94a3b8;">Total Course Fee</td>
          <td style="padding:5px 0;font-weight:bold;text-align:right;font-family:monospace;color:#ffffff;">PKR ${data.totalFee.toLocaleString()}</td>
        </tr>
        <tr>
          <td style="padding:5px 0;color:#6ee7b7;">Paid Amount (Deducted)</td>
          <td style="padding:5px 0;font-weight:bold;text-align:right;font-family:monospace;color:#34d399;">- PKR ${data.paidAmount.toLocaleString()}</td>
        </tr>
        <tr style="border-top:1px solid #1e293b;">
          <td style="padding:9px 0 4px 0;font-weight:bold;color:${remainingColor};">Remaining Balance</td>
          <td style="padding:9px 0 4px 0;font-weight:bold;font-size:16px;text-align:right;font-family:monospace;color:${remainingColor};">PKR ${data.remainingFee.toLocaleString()}</td>
        </tr>
        <tr>
          <td style="padding:4px 0;color:#94a3b8;font-size:12px;">Method &amp; TID</td>
          <td style="padding:4px 0;text-align:right;font-size:12px;font-family:monospace;">${safeMethod} · ${safeTid} (${safeDate})</td>
        </tr>
      </table>
    </div>

    <div style="background:#081c38;padding:16px 20px;border-radius:14px;border:1px solid #22d3ee66;margin-bottom:16px;">
      <h3 style="margin:0 0 8px 0;font-size:14px;color:#22d3ee;text-transform:uppercase;letter-spacing:1px;">
        Student LMS Portal Login Credentials
      </h3>
      <p style="margin:0 0 10px 0;font-size:12.5px;color:#cbd5e1;">
        Admin verification complete hote hi aap neeche diye gaye credentials se Student Portal mein login kar sakenge:
      </p>
      <div style="background:#030914;padding:12px 14px;border-radius:10px;border:1px solid #1e3a5f;font-size:13px;">
        <p style="margin:4px 0;"><strong>Portal Link:</strong> <a href="${safePortalUrl}" style="color:#22d3ee;">${safePortalUrl}</a></p>
        <p style="margin:4px 0;"><strong>Student ID / Email:</strong> <span style="font-family:monospace;color:#ffffff;">${safeStudentId}</span> (${safeEmail})</p>
        <p style="margin:4px 0;"><strong>Password:</strong> <span style="font-family:monospace;color:#fbbf24;font-weight:bold;">${safePassword}</span></p>
      </div>
    </div>

    ${safeDriveUrl ? `
    <p style="margin:0 0 14px 0;font-size:13px;">
      <strong>Google Drive Archived Receipt:</strong>
      <a href="${safeDriveUrl}" style="color:#fbbf24;font-weight:bold;">View Receipt in Google Drive</a>
    </p>` : ''}

    <p style="margin:0;font-size:12px;color:#94a3b8;border-top:1px solid #1e293b;padding-top:14px;">
      ${opts.hasSlipAttachment ? 'Attached: Official SkillAI Fee Paid Slip (PNG)' : ''}${opts.hasSlipAttachment && opts.hasReceiptAttachment ? ' + Original Fee Receipt' : ''}<br/>
      SkillAI Tech Institute, Y/272 Housing Colony, Nankana Sahib · WhatsApp: 0301-4870303
    </p>
  </div>`;
}
