'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import API from '@/lib/api';
import { toast } from 'sonner';
import {
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  MouseSensor,
  TouchSensor,
  useSensor, 
  useSensors, 
  DragEndEvent, 
  DragStartEvent,
  DragOverlay,
  useDraggable, 
  useDroppable,
  defaultDropAnimationSideEffects,
  DropAnimation,
} from '@dnd-kit/core';
import {
  arrayMove, 
  SortableContext, 
  sortableKeyboardCoordinates,
  verticalListSortingStrategy, 
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { 
  GripVertical, 
  Trash2, 
  Plus, 
  Save, 
  Share2, 
  LayoutDashboard, 
  BarChart3, 
  LogOut, 
  Download, 
  QrCode,
  Smartphone,
  Copy,
  Check,
  Menu,
  X
} from 'lucide-react';

const FIELD_TYPES = [
  { type: 'text', label: 'Text Input', icon: 'T', color: '#6366f1' },
  { type: 'email', label: 'Email', icon: '@', color: '#8b5cf6' },
  { type: 'number', label: 'Number', icon: '#', color: '#ec4899' },
  { type: 'phone', label: 'Phone', icon: '📞', color: '#f59e0b' },
  { type: 'numerical codes', label: 'Code', icon: '🔢', color: '#10b981' },
  { type: 'dropdown', label: 'Dropdown', icon: '▼', color: '#3b82f6' },
  { type: 'checkbox', label: 'Checkbox', icon: '☑', color: '#22c55e' },
  { type: 'radio', label: 'Radio', icon: '○', color: '#f97316' },
  { type: 'date', label: 'Date', icon: '📅', color: '#06b6d4' },
  { type: 'textarea', label: 'Textarea', icon: '¶', color: '#84cc16' },
  { type: 'file', label: 'File', icon: '📎', color: '#a855f7' },
];

interface Field {
  _id?: string;
  type: string;
  label: string;
  placeholder?: string;
  options?: string[];
  required: boolean;
  order: number;
  min?: string;
  max?: string;
  minDate?: string;
  maxDate?: string;
  wordLimit?: number;
  digitLimit?: number;
  maxLength?: number;
  allowedTypes?: string[];
}

interface Response {
  _id: string;
  formId: string;
  answers: Record<string, any>;
  submittedAt: string;
}

// ========== PLACEHOLDERS ==========
function FormingoLogo({ size = 32 }: { size?: number }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '8px',
      background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'white', fontWeight: 800, fontSize: size * 0.5,
    }}>F</div>
  );
}

function ThemeSwitcher() {
  return (
    <button style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #ccc', background: 'transparent', cursor: 'pointer', fontSize: '13px' }}>
      🌙
    </button>
  );
}

// ========== QR CODE ==========
function QRCodeDisplay({ url, size = 200 }: { url: string; size?: number }) {
  const [qrSvg, setQrSvg] = useState('');
  useEffect(() => {
    setQrSvg(`https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(url)}`);
  }, [url, size]);
  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <img src={qrSvg} alt="QR Code" style={{ width: size, height: size, borderRadius: '12px' }} />
      <p style={{ fontSize: '12px', color: '#888', marginTop: '10px' }}>Scan to open form</p>
    </div>
  );
}

// ========== MOBILE PREVIEW ==========
function MobilePreview({ form, fields, T, onClose }: { form: any; fields: Field[]; T: any; onClose: () => void }) {
  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 2000, padding: '20px',
    }} onClick={onClose}>
      <div style={{
        width: '375px', maxHeight: '80vh', background: T.bg, borderRadius: '40px',
        border: '12px solid #1a1a2e', overflow: 'hidden', position: 'relative',
      }} onClick={e => e.stopPropagation()}>
        <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: '120px', height: '28px', background: '#1a1a2e', borderRadius: '0 0 20px 20px', zIndex: 10 }} />
        <div style={{ height: '100%', overflowY: 'auto', padding: '40px 20px 20px' }}>
          <div style={{ background: T.card, border: `1px solid ${T.cardBorder}`, borderRadius: '16px', padding: '24px', marginBottom: '16px' }}>
            <h1 style={{ color: T.text, fontSize: '20px', fontWeight: 800, marginBottom: '8px' }}>{form.title}</h1>
            {form.description && <p style={{ color: T.textMuted, fontSize: '13px' }}>{form.description}</p>}
          </div>
          {fields.map((field, i) => (
            <div key={i} style={{ background: T.card, border: `1px solid ${T.cardBorder}`, borderRadius: '12px', padding: '16px', marginBottom: '12px' }}>
              <label style={{ color: T.text, fontSize: '13px', fontWeight: 600, display: 'block', marginBottom: '8px' }}>
                {field.label}{field.required && <span style={{ color: T.danger }}>*</span>}
              </label>
              <div style={{ width: '100%', padding: '10px 12px', background: T.inputBg, border: `1px solid ${T.inputBorder}`, borderRadius: '8px', color: T.text, fontSize: '13px', minHeight: '40px' }}>
                {field.placeholder || `Enter ${field.type}...`}
              </div>
            </div>
          ))}
          <button style={{ width: '100%', padding: '12px', borderRadius: '10px', border: 'none', background: T.buttonGradient, color: 'white', fontWeight: 700, fontSize: '14px' }}>
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}

// ========== EXPORT FUNCTIONS ==========
function downloadCSV(data: any[], filename: string) {
  if (data.length === 0) { toast.error('No data to export'); return; }
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(h => {
      const val = row[h];
      if (val === null || val === undefined) return '';
      const str = String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) return `"${str.replace(/"/g, '""')}"`;
      return str;
    }).join(','))
  ].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
  toast.success('CSV downloaded!');
}

function downloadExcel(data: any[], filename: string) {
  if (data.length === 0) { toast.error('No data to export'); return; }
  const headers = Object.keys(data[0]);
  let html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Sheet1</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head><body><table>`;
  html += '<tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr>';
  html += data.map(row => '<tr>' + headers.map(h => `<td>${row[h] !== null && row[h] !== undefined ? String(row[h]).replace(/</g, '&lt;') : ''}</td>`).join('') + '</tr>').join('');
  html += '</table></body></html>';
  const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.xls`;
  link.click();
  URL.revokeObjectURL(link.href);
  toast.success('Excel downloaded!');
}

// ========== DRAG OVERLAY ==========
function DragOverlayItem({ ft, T }: { ft: any; T: any }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px',
      borderRadius: '10px', background: T.card, border: `2px solid ${T.accent}`,
      color: T.text, fontSize: '14px', boxShadow: '0 8px 30px rgba(0,0,0,0.2)',
      cursor: 'grabbing', width: '220px',
    }}>
      <span style={{ fontSize: '12px', width: '24px', height: '24px', borderRadius: '6px', background: `${ft.color}20`, color: ft.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
        {ft.icon}
      </span>
      <span>{ft.label}</span>
    </div>
  );
}

// ========== SIDEBAR ITEM (CRITICAL: touch-action: none) ==========
function SidebarItem({ ft, T, onClick }: { ft: any; T: any; onClick: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `sidebar-${ft.type}`,
    data: { type: ft.type, isSidebar: true, fieldType: ft },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.3 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={onClick}
      style={{
        ...style,
        display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px',
        borderRadius: '10px', border: 'none', background: 'transparent',
        color: T.textMuted, fontSize: '13px', cursor: 'grab', textAlign: 'left',
        transition: 'all 0.15s ease', userSelect: 'none',
        touchAction: 'none', // 🔥 CRITICAL: Prevents scroll on mobile while dragging
        WebkitUserSelect: 'none',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.background = T.accentSoft;
        (e.currentTarget as HTMLElement).style.color = T.accentText;
        (e.currentTarget as HTMLElement).style.transform = 'translateX(4px)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.background = 'transparent';
        (e.currentTarget as HTMLElement).style.color = T.textMuted;
        (e.currentTarget as HTMLElement).style.transform = 'translateX(0)';
      }}
    >
      <span style={{ fontSize: '12px', width: '28px', height: '28px', borderRadius: '8px', background: `${ft.color}15`, color: ft.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>
        {ft.icon}
      </span>
      <span style={{ fontWeight: 500 }}>{ft.label}</span>
    </div>
  );
}

// ========== SORTABLE FIELD (CRITICAL: touch-action: none) ==========
function SortableField({ field, index, onUpdate, onDelete, T }: {
  field: Field; index: number;
  onUpdate: (index: number, updated: Field) => void;
  onDelete: (index: number) => void;
  T: any;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: field._id || `field-${index}`,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={{
      ...style,
      background: T.card,
      border: `1px solid ${isDragging ? T.accent : T.cardBorder}`,
      borderRadius: '14px', padding: '16px', marginBottom: '12px',
      backdropFilter: 'blur(10px)',
      boxShadow: isDragging ? `0 8px 30px ${T.accentGlow}` : 'none',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
        <div 
          {...attributes} 
          {...listeners} 
          style={{ 
            cursor: 'grab', color: T.textSubtle, padding: '4px',
            touchAction: 'none', // 🔥 CRITICAL for mobile drag
            WebkitUserSelect: 'none',
          }}
        >
          <GripVertical size={18} />
        </div>
        <span style={{ fontSize: '11px', padding: '4px 10px', borderRadius: '100px', fontWeight: 600, background: T.accentSoft, color: T.accentText }}>
          {field.type}
        </span>
        <div style={{ flex: 1 }} />
        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: T.textMuted, cursor: 'pointer' }}>
          <input type="checkbox" checked={field.required} onChange={(e) => onUpdate(index, { ...field, required: e.target.checked })} style={{ accentColor: T.accent }} />
          Required
        </label>
        <button onClick={() => onDelete(index)} style={{ background: 'none', border: 'none', color: T.danger, cursor: 'pointer', padding: '4px' }}>
          <Trash2 size={16} />
        </button>
      </div>

      <input type="text" value={field.label} onChange={(e) => onUpdate(index, { ...field, label: e.target.value })} placeholder="Enter field label..."
        style={{ width: '100%', padding: '10px 14px', background: T.inputBg, border: `1px solid ${T.inputBorder}`, borderRadius: '10px', color: T.text, fontSize: '14px', outline: 'none', marginBottom: '10px', boxSizing: 'border-box' }} />

      {['text', 'textarea'].includes(field.type) && (
        <input type="text" value={field.placeholder || ''} onChange={(e) => onUpdate(index, { ...field, placeholder: e.target.value })} placeholder="Enter placeholder text..."
          style={{ width: '100%', padding: '10px 14px', background: T.inputBg, border: `1px solid ${T.inputBorder}`, borderRadius: '10px', color: T.text, fontSize: '14px', outline: 'none', marginBottom: '10px', boxSizing: 'border-box' }} />
      )}

      {field.type === 'email' && (
        <p style={{ fontSize: '12px', color: T.accentText, background: T.accentSoft, padding: '8px 12px', borderRadius: '8px', marginBottom: '10px' }}>✅ Auto-validates email format</p>
      )}

      {field.type === 'number' && (
        <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
          <input type="number" value={field.min ?? ''} onChange={(e) => onUpdate(index, { ...field, min: e.target.value })} placeholder="Min" onWheel={(e) => e.currentTarget.blur()}
            style={{ flex: 1, padding: '10px 14px', background: T.inputBg, border: `1px solid ${T.inputBorder}`, borderRadius: '10px', color: T.text, fontSize: '14px', outline: 'none' }} />
          <input type="number" value={field.max ?? ''} onChange={(e) => onUpdate(index, { ...field, max: e.target.value })} placeholder="Max" onWheel={(e) => e.currentTarget.blur()}
            style={{ flex: 1, padding: '10px 14px', background: T.inputBg, border: `1px solid ${T.inputBorder}`, borderRadius: '10px', color: T.text, fontSize: '14px', outline: 'none' }} />
        </div>
      )}

      {field.type === 'phone' && (
        <p style={{ fontSize: '12px', color: T.accentText, background: T.accentSoft, padding: '8px 12px', borderRadius: '8px', marginBottom: '10px' }}>✅ Only 10 digits allowed</p>
      )}

      {field.type === 'date' && (
        <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: '11px', color: T.textSubtle, marginBottom: '4px' }}>Min Date:</p>
            <input type="date" value={field.minDate || ''} onChange={(e) => onUpdate(index, { ...field, minDate: e.target.value })}
              style={{ width: '100%', padding: '10px 14px', background: T.inputBg, border: `1px solid ${T.inputBorder}`, borderRadius: '10px', color: T.text, fontSize: '14px', outline: 'none' }} />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: '11px', color: T.textSubtle, marginBottom: '4px' }}>Max Date:</p>
            <input type="date" value={field.maxDate || ''} onChange={(e) => onUpdate(index, { ...field, maxDate: e.target.value })}
              style={{ width: '100%', padding: '10px 14px', background: T.inputBg, border: `1px solid ${T.inputBorder}`, borderRadius: '10px', color: T.text, fontSize: '14px', outline: 'none' }} />
          </div>
        </div>
      )}

      {field.type === 'textarea' && (
        <div style={{ marginBottom: '10px' }}>
          <input type="number" value={field.wordLimit || ''} onChange={(e) => onUpdate(index, { ...field, wordLimit: parseInt(e.target.value) || undefined })} placeholder="Word limit (optional)..." onWheel={(e) => e.currentTarget.blur()}
            style={{ width: '100%', padding: '10px 14px', background: T.inputBg, border: `1px solid ${T.inputBorder}`, borderRadius: '10px', color: T.text, fontSize: '14px', outline: 'none' }} />
        </div>
      )}

      {field.type === 'numerical codes' && (
        <div style={{ marginBottom: '10px' }}>
          <p style={{ fontSize: '11px', color: T.textSubtle, marginBottom: '4px' }}>Exact digit limit:</p>
          <input type="number" value={field.digitLimit || ''} onChange={(e) => onUpdate(index, { ...field, digitLimit: parseInt(e.target.value) || undefined })} placeholder="e.g. 6 for OTP" onWheel={(e) => e.currentTarget.blur()} min={1} max={20}
            style={{ width: '100%', padding: '10px 14px', background: T.inputBg, border: `1px solid ${T.inputBorder}`, borderRadius: '10px', color: T.text, fontSize: '14px', outline: 'none' }} />
        </div>
      )}

      {['dropdown', 'radio', 'checkbox'].includes(field.type) && (
        <div style={{ marginTop: '8px' }}>
          <p style={{ fontSize: '11px', color: T.textSubtle, marginBottom: '8px', fontWeight: 600 }}>Options:</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {(field.options || []).map((opt, optIndex) => (
              <div key={optIndex} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input type="text" value={opt} onChange={(e) => { const newOptions = [...(field.options || [])]; newOptions[optIndex] = e.target.value; onUpdate(index, { ...field, options: newOptions }); }} placeholder={`Option ${optIndex + 1}`}
                  style={{ flex: 1, padding: '10px 14px', background: T.inputBg, border: `1px solid ${T.inputBorder}`, borderRadius: '10px', color: T.text, fontSize: '14px', outline: 'none' }} />
                <button onClick={() => { const newOptions = (field.options || []).filter((_, i) => i !== optIndex); onUpdate(index, { ...field, options: newOptions }); }} style={{ background: 'none', border: 'none', color: T.danger, cursor: 'pointer', padding: '4px' }}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <button onClick={() => onUpdate(index, { ...field, options: [...(field.options || []), ''] })} style={{ padding: '10px', border: `1px dashed ${T.accent}40`, borderRadius: '10px', color: T.accentText, fontSize: '13px', cursor: 'pointer', background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              <Plus size={14} /> Add Option
            </button>
          </div>
        </div>
      )}

      {field.type === 'file' && (
        <div style={{ marginTop: '8px' }}>
          <p style={{ fontSize: '11px', color: T.textSubtle, marginBottom: '8px', fontWeight: 600 }}>Allowed types:</p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {['image', 'pdf', 'doc', 'any'].map(type => (
              <label key={type} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: 'pointer', color: T.textMuted }}>
                <input type="checkbox" checked={(field.allowedTypes || []).includes(type)} onChange={(e) => { const current = field.allowedTypes || []; const newTypes = e.target.checked ? [...current, type] : current.filter((t: string) => t !== type); onUpdate(index, { ...field, allowedTypes: newTypes }); }} style={{ accentColor: T.accent }} />
                {type}
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ========== MAIN COMPONENT ==========
export default function BuilderPage() {
  const { id } = useParams();
  const router = useRouter();
  const { theme: T } = useTheme();
  const [form, setForm] = useState<any>(null);
  const [fields, setFields] = useState<Field[]>([]);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [responses, setResponses] = useState<Response[]>([]);
  const [showResponses, setShowResponses] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [showMobilePreview, setShowMobilePreview] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeDragItem, setActiveDragItem] = useState<any>(null);

  // ===== SMOOTH SENSORS (Mouse + Touch, NO PointerSensor) =====
  const mouseSensor = useSensor(MouseSensor, {
    activationConstraint: { distance: 5 },
  });

  const touchSensor = useSensor(TouchSensor, {
    activationConstraint: {
      delay: 200,  // 200ms hold before drag starts (prevents accidental drags)
      tolerance: 8, // 8px movement allowed during delay
    },
  });

  const keyboardSensor = useSensor(KeyboardSensor, {
    coordinateGetter: sortableKeyboardCoordinates,
  });

  const sensors = useSensors(mouseSensor, touchSensor, keyboardSensor);

  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: 'canvas-drop',
  });

  useEffect(() => {
    fetchForm();
    fetchResponses();
  }, [id]);

  const fetchForm = async () => {
    try {
      const res = await API.get(`/forms/${id}`);
      setForm(res.data);
      setFields(res.data.fields || []);
    } catch (err) {
      toast.error('Failed to load form');
    }
  };

  const fetchResponses = async () => {
    try {
      const res = await API.get(`/forms/${id}/responses`);
      setResponses(res.data || []);
    } catch (err) {}
  };

  const createFieldFromType = (type: string): Field => ({
    _id: `temp-${Date.now()}`,
    type,
    label: `${type.charAt(0).toUpperCase() + type.slice(1)} Field`,
    placeholder: '',
    options: ['dropdown', 'radio', 'checkbox'].includes(type) ? ['Option 1', 'Option 2'] : [],
    required: false,
    order: fields.length,
  });

  const addField = (type: string) => {
    setFields(prev => [...prev, createFieldFromType(type)]);
    toast.success(`${type} field added!`);
  };

  const updateField = (index: number, updated: Field) => {
    const newFields = [...fields];
    newFields[index] = updated;
    setFields(newFields);
  };

  const deleteField = (index: number) => {
    setFields(fields.filter((_, i) => i !== index));
  };

  // ===== DRAG HANDLERS =====
  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    if (active.data.current?.isSidebar) {
      setActiveDragItem(active.data.current.fieldType);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragItem(null);

    if (!over) return;

    if (active.data.current?.isSidebar) {
      const type = active.data.current.type as string;
      addField(type);
      return;
    }

    if (active.id !== over.id) {
      const oldIndex = fields.findIndex(f => (f._id || `field-${fields.indexOf(f)}`) === active.id);
      const newIndex = fields.findIndex(f => (f._id || `field-${fields.indexOf(f)}`) === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        setFields(arrayMove(fields, oldIndex, newIndex));
      }
    }
  };

  const dropAnimation: DropAnimation = {
    sideEffects: defaultDropAnimationSideEffects({
      styles: { active: { opacity: '0.5' } },
    }),
  };

  const saveForm = async () => {
    setSaving(true);
    try {
      const cleanFields = fields.map((f, i) => {
        const { _id, ...rest } = f;
        const isTemp = String(_id).startsWith('temp-');
        return isTemp ? { ...rest, order: i } : { ...f, order: i };
      });
      await API.put(`/forms/${id}`, {
        title: form.title,
        description: form.description,
        fields: cleanFields,
      });
      toast.success('Form saved!');
    } catch (err) {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async () => {
    setPublishing(true);
    try {
      const res = await API.patch(`/forms/${id}/publish`);
      setForm({ ...form, isPublished: res.data.isPublished });
      toast.success(res.data.isPublished ? 'Form published!' : 'Form unpublished!');
    } catch (err) {
      toast.error('Failed to publish');
    } finally {
      setPublishing(false);
    }
  };

  const handleExportCSV = () => {
    if (responses.length === 0) { toast.error('No responses yet'); return; }
    const flatData = responses.map((r, i) => ({ 'S.No': i + 1, 'Submitted At': new Date(r.submittedAt).toLocaleString(), ...r.answers }));
    downloadCSV(flatData, `${form?.title || 'form'}-responses`);
  };

  const handleExportExcel = () => {
    if (responses.length === 0) { toast.error('No responses yet'); return; }
    const flatData = responses.map((r, i) => ({ 'S.No': i + 1, 'Submitted At': new Date(r.submittedAt).toLocaleString(), ...r.answers }));
    downloadExcel(flatData, `${form?.title || 'form'}-responses`);
  };

  const handleCopyLink = () => {
    const currentTheme = typeof window !== 'undefined' ? (localStorage.getItem('theme') || 'light') : 'light';
    const url = `${window.location.origin}/f/${id}?theme=${currentTheme}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success('Link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const formUrl = typeof window !== 'undefined' ? `${window.location.origin}/f/${id}` : '';

  if (!form) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: T.bg }}>
      <div style={{ width: '40px', height: '40px', border: `3px solid ${T.accentSoft}`, borderTop: `3px solid ${T.accent}`, borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <DndContext 
      sensors={sensors} 
      collisionDetection={closestCenter} 
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div style={{ minHeight: '100vh', background: T.bg, fontFamily: "'Plus Jakarta Sans','Inter',sans-serif", transition: 'background 0.4s', display: 'flex' }}>
        
        {/* MOBILE SIDEBAR OVERLAY */}
        {sidebarOpen && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 150 }} onClick={() => setSidebarOpen(false)} />
        )}

        {/* LEFT SIDEBAR */}
        <aside style={{
          width: '260px', flexShrink: 0, background: T.card, borderRight: `1px solid ${T.cardBorder}`,
          display: 'flex', flexDirection: 'column', height: '100vh',
          position: 'fixed', left: 0, top: 0, zIndex: 200,
          transform: sidebarOpen ? 'translateX(0)' : undefined,
        }} className="sidebar">
          {/* Logo */}
          <div style={{ padding: '20px 16px', borderBottom: `1px solid ${T.cardBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FormingoLogo size={32} />
              <span style={{ color: T.text, fontWeight: 800, fontSize: '16px' }}>Formingo</span>
            </div>
            <button onClick={() => setSidebarOpen(false)} style={{ background: 'none', border: 'none', color: T.textMuted, cursor: 'pointer' }} className="mobile-only">
              <X size={20} />
            </button>
          </div>

          {/* Navigation */}
          <div style={{ padding: '12px', borderBottom: `1px solid ${T.cardBorder}` }}>
            <button onClick={() => router.push('/dashboard')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '10px', border: 'none', background: 'transparent', color: T.textMuted, fontSize: '13px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = T.accentSoft; (e.currentTarget as HTMLElement).style.color = T.accentText; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = T.textMuted; }}>
              <LayoutDashboard size={16} /> Dashboard
            </button>
            <button onClick={() => router.push('/analytics')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '10px', border: 'none', background: 'transparent', color: T.textMuted, fontSize: '13px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = T.accentSoft; (e.currentTarget as HTMLElement).style.color = T.accentText; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = T.textMuted; }}>
              <BarChart3 size={16} /> Analytics
            </button>
          </div>

          {/* Fields */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
            <p style={{ fontSize: '11px', fontWeight: 700, color: T.textSubtle, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>
              Drag Fields to Canvas
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {FIELD_TYPES.map((ft) => (
                <SidebarItem key={ft.type} ft={ft} T={T} onClick={() => { addField(ft.type); setSidebarOpen(false); }} />
              ))}
            </div>
          </div>

          {/* Logout */}
          <div style={{ padding: '12px', borderTop: `1px solid ${T.cardBorder}` }}>
            <button onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('user'); router.push('/login'); }} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '10px', border: 'none', background: 'transparent', color: T.danger, fontSize: '13px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = `${T.danger}15`; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        </aside>

        {/* RIGHT CONTENT */}
        <main style={{ marginLeft: '260px', flex: 1, width: '100%' }} className="main-content">
          {/* Navbar */}
          <nav style={{ background: T.navBg, borderBottom: `1px solid ${T.navBorder}`, padding: '0 1.5rem', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backdropFilter: 'blur(12px)', position: 'sticky', top: 0, zIndex: 100 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <button onClick={() => setSidebarOpen(true)} style={{ background: 'none', border: 'none', color: T.textMuted, cursor: 'pointer', padding: '8px' }} className="mobile-only">
                <Menu size={20} />
              </button>
              <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                style={{ fontWeight: 700, color: T.text, fontSize: '16px', border: 'none', outline: 'none', background: 'transparent', minWidth: '200px' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ThemeSwitcher />
              
              <button onClick={() => setShowResponses(!showResponses)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px', border: `1px solid ${T.cardBorder}`, borderRadius: '10px', color: T.textMuted, background: showResponses ? T.accentSoft : 'none', cursor: 'pointer', fontSize: '13px' }}>
                <BarChart3 size={14} /> <span className="hide-on-mobile">Responses</span> ({responses.length})
              </button>

              <button onClick={() => setShowMobilePreview(true)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px', border: `1px solid ${T.cardBorder}`, borderRadius: '10px', color: T.textMuted, background: 'none', cursor: 'pointer', fontSize: '13px' }}>
                <Smartphone size={14} /> <span className="hide-on-mobile">Preview</span>
              </button>

              {form.isPublished && (
                <>
                  <button onClick={handleCopyLink} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px', border: `1px solid ${T.cardBorder}`, borderRadius: '10px', color: T.textMuted, background: copied ? T.accentSoft : 'none', cursor: 'pointer', fontSize: '13px' }}>
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    <span className="hide-on-mobile">{copied ? 'Copied!' : 'Copy'}</span>
                  </button>
                  <button onClick={() => setShowQR(!showQR)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px', border: `1px solid ${T.cardBorder}`, borderRadius: '10px', color: T.textMuted, background: showQR ? T.accentSoft : 'none', cursor: 'pointer', fontSize: '13px' }}>
                    <QrCode size={14} /> <span className="hide-on-mobile">QR</span>
                  </button>
                </>
              )}
              <button onClick={togglePublish} disabled={publishing} style={{ padding: '8px 14px', borderRadius: '10px', fontWeight: 600, fontSize: '13px', cursor: 'pointer', border: 'none', background: form.isPublished ? T.buttonGradient : '#22c55e', color: 'white', opacity: publishing ? 0.7 : 1 }}>
                {publishing ? '...' : (form.isPublished ? 'Unpublish' : 'Publish')}
              </button>
              <button onClick={saveForm} disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '10px', fontWeight: 600, fontSize: '13px', cursor: 'pointer', border: 'none', background: T.buttonGradient, color: 'white', boxShadow: `0 0 20px ${T.accentGlow}`, opacity: saving ? 0.7 : 1 }}>
                <Save size={14} /> <span className="hide-on-mobile">{saving ? 'Saving...' : 'Save'}</span>
              </button>
            </div>
          </nav>

          {/* QR Modal */}
          {showQR && form.isPublished && (
            <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setShowQR(false)}>
              <div style={{ background: T.card, borderRadius: '20px', padding: '30px', maxWidth: '400px', width: '90%', border: `1px solid ${T.cardBorder}` }} onClick={e => e.stopPropagation()}>
                <h3 style={{ color: T.text, marginBottom: '10px', textAlign: 'center' }}>Share Form</h3>
                <p style={{ color: T.textMuted, fontSize: '13px', textAlign: 'center', marginBottom: '20px', wordBreak: 'break-all' }}>{formUrl}</p>
                <QRCodeDisplay url={formUrl} size={200} />
                <button onClick={() => setShowQR(false)} style={{ width: '100%', padding: '10px', borderRadius: '10px', border: 'none', background: T.buttonGradient, color: 'white', cursor: 'pointer', marginTop: '10px' }}>Close</button>
              </div>
            </div>
          )}

          {/* Mobile Preview */}
          {showMobilePreview && <MobilePreview form={form} fields={fields} T={T} onClose={() => setShowMobilePreview(false)} />}

          {/* Responses Panel */}
          {showResponses && (
            <div style={{ background: T.card, borderBottom: `1px solid ${T.cardBorder}`, padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ color: T.text, margin: 0 }}>Responses ({responses.length})</h3>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={handleExportCSV} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px', border: `1px solid ${T.cardBorder}`, background: T.inputBg, color: T.text, cursor: 'pointer', fontSize: '13px' }}>
                    <Download size={14} /> CSV
                  </button>
                  <button onClick={handleExportExcel} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px', border: `1px solid ${T.cardBorder}`, background: T.inputBg, color: T.text, cursor: 'pointer', fontSize: '13px' }}>
                    <Download size={14} /> Excel
                  </button>
                </div>
              </div>
              {responses.length === 0 ? (
                <p style={{ color: T.textMuted, textAlign: 'center', padding: '20px' }}>No responses yet</p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: `1px solid ${T.cardBorder}` }}>
                        <th style={{ padding: '10px', textAlign: 'left', color: T.textSubtle, fontSize: '12px' }}>#</th>
                        <th style={{ padding: '10px', textAlign: 'left', color: T.textSubtle, fontSize: '12px' }}>Date</th>
                        {fields.map(f => <th key={f._id || f.label} style={{ padding: '10px', textAlign: 'left', color: T.textSubtle, fontSize: '12px' }}>{f.label}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {responses.map((resp, idx) => (
                        <tr key={resp._id} style={{ borderBottom: `1px solid ${T.cardBorder}` }}>
                          <td style={{ padding: '10px', color: T.text, fontSize: '13px' }}>{idx + 1}</td>
                          <td style={{ padding: '10px', color: T.text, fontSize: '13px' }}>{new Date(resp.submittedAt).toLocaleDateString()}</td>
                          {fields.map(f => <td key={f._id || f.label} style={{ padding: '10px', color: T.text, fontSize: '13px' }}>{resp.answers[f.label] || resp.answers[f._id || ''] || '-'}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Canvas */}
          <div style={{ maxWidth: '800px', margin: '0 auto', padding: '1.5rem' }}>
            <textarea value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Form description (optional)..."
              style={{ width: '100%', padding: '14px 16px', background: T.card, border: `1px solid ${T.cardBorder}`, borderRadius: '14px', color: T.text, fontSize: '14px', outline: 'none', resize: 'none', marginBottom: '16px', boxSizing: 'border-box', fontFamily: 'inherit' }} rows={2} />

            <div ref={setDropRef} style={{ minHeight: '400px', border: `2px dashed ${isOver ? T.accent : T.cardBorder}`, borderRadius: '16px', padding: '20px', background: isOver ? `${T.accent}08` : 'transparent', transition: 'all 0.2s' }}>
              {fields.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '80px 20px', color: T.textSubtle }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }}>+</div>
                  <p style={{ fontSize: '16px', marginBottom: '8px' }}>Drag fields from the sidebar</p>
                  <p style={{ fontSize: '13px', opacity: 0.7 }}>Drop them here to build your form</p>
                </div>
              ) : (
                <SortableContext items={fields.map((f, i) => f._id || `field-${i}`)} strategy={verticalListSortingStrategy}>
                  <div>
                    {fields.map((field, index) => (
                      <SortableField key={field._id || index} field={field} index={index} onUpdate={updateField} onDelete={deleteField} T={T} />
                    ))}
                  </div>
                </SortableContext>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Drag Overlay */}
      <DragOverlay dropAnimation={dropAnimation}>
        {activeDragItem ? <DragOverlayItem ft={activeDragItem} T={T} /> : null}
      </DragOverlay>

      {/* RESPONSIVE CSS */}
      <style jsx global>{`\n        @media (max-width: 768px) {\n          .sidebar {\n            transform: translateX(-100%);\n            transition: transform 0.3s ease;\n          }\n          .sidebar.open {\n            transform: translateX(0);\n          }\n          .main-content {\n            margin-left: 0 !important;\n          }\n          .mobile-only {\n            display: block !important;\n          }\n          .hide-on-mobile {\n            display: none !important;\n          }\n        }\n        @media (min-width: 769px) {\n          .sidebar {\n            transform: translateX(0) !important;\n          }\n          .mobile-only {\n            display: none !important;\n          }\n        }\n      `}</style>
    </DndContext>
  );
}