import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Printer,
  FileDown,
  FileSpreadsheet,
  RotateCcw,
  CalendarRange,
  Eye,
} from 'lucide-react';

type Semester = 'Ganjil' | 'Genap';

interface ProtaRow {
  id: string;
  semester: Semester;
  cp: string;
  tp: string;
  materi: string;
  jp: number;
  pelaksanaan: string;
  keterangan: string;
}

interface ProtaIdentity {
  namaSekolah: string;
  mataPelajaran: string;
  kelasFase: string;
  tahunAjaran: string;
  namaGuru: string;
  nipGuru: string;
  namaKepalaSekolah: string;
  nipKepalaSekolah: string;
  tempatTanggal: string;
}

interface ProtaDraft {
  identity: ProtaIdentity;
  rows: ProtaRow[];
}

const STORAGE_KEY = 'prota_promes_draft_v1';

const sampleDraft: ProtaDraft = {
  identity: {
    namaSekolah: 'SD NEGERI KEDUNG DALAM I',
    mataPelajaran: 'Ilmu Pengetahuan Alam dan Sosial (IPAS)',
    kelasFase: 'IV / Fase B',
    tahunAjaran: '2026/2027',
    namaGuru: '',
    nipGuru: '',
    namaKepalaSekolah: '',
    nipKepalaSekolah: '',
    tempatTanggal: 'Tangerang, 13 Juli 2026',
  },
  rows: [
    {
      id: 'contoh-1',
      semester: 'Ganjil',
      cp: 'Peserta didik memahami bagian tubuh tumbuhan dan fungsinya.',
      tp: 'Mengidentifikasi bagian tubuh tumbuhan dan menjelaskan fungsinya.',
      materi: 'Bagian Tubuh Tumbuhan',
      jp: 6,
      pelaksanaan: 'Juli, minggu ke-3 dan ke-4',
      keterangan: 'Contoh, silakan diganti',
    },
    {
      id: 'contoh-2',
      semester: 'Ganjil',
      cp: 'Peserta didik memahami proses fotosintesis pada tumbuhan.',
      tp: 'Menjelaskan proses fotosintesis dan faktor yang memengaruhinya.',
      materi: 'Fotosintesis',
      jp: 6,
      pelaksanaan: 'Agustus, minggu ke-1 dan ke-2',
      keterangan: '',
    },
    {
      id: 'contoh-3',
      semester: 'Genap',
      cp: 'Peserta didik memahami gaya dan pengaruhnya terhadap gerak benda.',
      tp: 'Mengidentifikasi jenis gaya dan pengaruhnya dalam kehidupan sehari-hari.',
      materi: 'Gaya di Sekitar Kita',
      jp: 8,
      pelaksanaan: 'Januari, minggu ke-2 sampai ke-4',
      keterangan: '',
    },
    {
      id: 'contoh-4',
      semester: 'Genap',
      cp: 'Peserta didik memahami perubahan wujud benda dan energi.',
      tp: 'Menjelaskan perubahan wujud benda akibat perubahan suhu.',
      materi: 'Perubahan Wujud Benda',
      jp: 6,
      pelaksanaan: 'Februari, minggu ke-1 dan ke-2',
      keterangan: '',
    },
  ],
};

const blankDraft = (): ProtaDraft => ({
  identity: { ...sampleDraft.identity, namaGuru: '', nipGuru: '', namaKepalaSekolah: '', nipKepalaSekolah: '' },
  rows: [
    {
      id: `baris-${Date.now()}`,
      semester: 'Ganjil',
      cp: '',
      tp: '',
      materi: '',
      jp: 2,
      pelaksanaan: '',
      keterangan: '',
    },
  ],
});

const inputCls =
  'w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white';
const labelCls = 'block text-xs font-semibold text-slate-600 mb-1';

function loadDraft(): ProtaDraft {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.identity && Array.isArray(parsed.rows)) return parsed;
    }
  } catch {
    // abaikan, pakai contoh
  }
  return sampleDraft;
}

export const ProtaPromes: React.FC = () => {
  const [draft, setDraft] = useState<ProtaDraft>(loadDraft);
  const [previewMode, setPreviewMode] = useState<'prota' | 'promes-ganjil' | 'promes-genap'>('prota');
  const [savedText, setSavedText] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
        setSavedText(
          `Draf tersimpan otomatis pukul ${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`
        );
      } catch {
        setSavedText('Gagal menyimpan draf di browser');
      }
    }, 400);
    return () => clearTimeout(t);
  }, [draft]);

  const { identity, rows } = draft;

  const totals = useMemo(() => {
    const sum = (list: ProtaRow[]) => list.reduce((acc, r) => acc + (Number(r.jp) || 0), 0);
    const ganjil = rows.filter((r) => r.semester === 'Ganjil');
    const genap = rows.filter((r) => r.semester === 'Genap');
    return {
      total: sum(rows),
      ganjil: sum(ganjil),
      genap: sum(genap),
      jumlahTp: rows.filter((r) => r.tp.trim() || r.materi.trim()).length,
    };
  }, [rows]);

  const previewRows = useMemo(() => {
    if (previewMode === 'prota') return rows;
    const sem: Semester = previewMode === 'promes-ganjil' ? 'Ganjil' : 'Genap';
    return rows.filter((r) => r.semester === sem);
  }, [rows, previewMode]);

  const previewTitle =
    previewMode === 'prota'
      ? 'PROGRAM TAHUNAN (PROTA)'
      : `PROGRAM SEMESTER (PROMES) SEMESTER ${previewMode === 'promes-ganjil' ? 'GANJIL' : 'GENAP'}`;

  const setIdentity = (patch: Partial<ProtaIdentity>) =>
    setDraft((d) => ({ ...d, identity: { ...d.identity, ...patch } }));

  const setRow = (id: string, patch: Partial<ProtaRow>) =>
    setDraft((d) => ({ ...d, rows: d.rows.map((r) => (r.id === id ? { ...r, ...patch } : r)) }));

  const addRow = () =>
    setDraft((d) => ({
      ...d,
      rows: [
        ...d.rows,
        {
          id: `baris-${Date.now()}`,
          semester: d.rows[d.rows.length - 1]?.semester || 'Ganjil',
          cp: '',
          tp: '',
          materi: '',
          jp: 2,
          pelaksanaan: '',
          keterangan: '',
        },
      ],
    }));

  const removeRow = (id: string) => setDraft((d) => ({ ...d, rows: d.rows.filter((r) => r.id !== id) }));

  const moveRow = (index: number, dir: -1 | 1) =>
    setDraft((d) => {
      const next = [...d.rows];
      const target = index + dir;
      if (target < 0 || target >= next.length) return d;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...d, rows: next };
    });

  const resetDraft = () => {
    if (window.confirm('Buat draf Prota Promes baru? Data yang sekarang akan diganti.')) {
      setDraft(blankDraft());
    }
  };

  const fileBase = () =>
    `${previewMode === 'prota' ? 'Prota' : previewMode === 'promes-ganjil' ? 'Promes_Ganjil' : 'Promes_Genap'}_${(identity.mataPelajaran || 'Mapel').replace(/[^a-zA-Z0-9]+/g, '_')}_${(identity.kelasFase || '').replace(/[^a-zA-Z0-9]+/g, '_')}`;

  const downloadBlob = (blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportExcel = () => {
    const esc = (s: string | number) =>
      String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const head = ['No', 'Semester', 'Capaian Pembelajaran (CP)', 'Tujuan Pembelajaran (TP)', 'Materi Pokok', 'Alokasi Waktu (JP)', 'Bulan/Minggu Pelaksanaan', 'Keterangan'];
    const body = previewRows
      .map(
        (r, i) =>
          `<tr><td>${i + 1}</td><td>${esc(r.semester)}</td><td>${esc(r.cp)}</td><td>${esc(r.tp)}</td><td>${esc(r.materi)}</td><td>${Number(r.jp) || 0}</td><td>${esc(r.pelaksanaan)}</td><td>${esc(r.keterangan)}</td></tr>`
      )
      .join('');
    const totalJp = previewRows.reduce((a, r) => a + (Number(r.jp) || 0), 0);
    const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8"></head><body>
      <h3>${esc(previewTitle)}</h3>
      <p>${esc(identity.namaSekolah)}<br>Mata Pelajaran: ${esc(identity.mataPelajaran)}<br>Kelas/Fase: ${esc(identity.kelasFase)}<br>Tahun Ajaran: ${esc(identity.tahunAjaran)}</p>
      <table border="1"><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${body}
      <tr><td colspan="5"><b>Total Alokasi Waktu</b></td><td><b>${totalJp} JP</b></td><td colspan="2"></td></tr></table>
      </body></html>`;
    downloadBlob(new Blob(['\ufeff' + html], { type: 'application/vnd.ms-excel' }), `${fileBase()}.xls`);
  };

  const exportWord = async () => {
    const docx = await import('docx');
    const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, PageOrientation } = docx;
    const cell = (text: string, bold = false, center = false) =>
      new TableCell({
        children: [
          new Paragraph({
            alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT,
            children: [new TextRun({ text: text || '-', bold, size: 20, font: 'Times New Roman' })],
          }),
        ],
      });
    const head = ['No', 'Semester', 'CP', 'TP', 'Materi Pokok', 'JP', 'Pelaksanaan', 'Keterangan'];
    const totalJp = previewRows.reduce((a, r) => a + (Number(r.jp) || 0), 0);
    const table = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({ children: head.map((h) => cell(h, true, true)) }),
        ...previewRows.map(
          (r, i) =>
            new TableRow({
              children: [
                cell(String(i + 1), false, true),
                cell(r.semester, false, true),
                cell(r.cp),
                cell(r.tp),
                cell(r.materi),
                cell(String(Number(r.jp) || 0), false, true),
                cell(r.pelaksanaan),
                cell(r.keterangan),
              ],
            })
        ),
        new TableRow({
          children: [cell('', true), cell('', true), cell('', true), cell('', true), cell('Total Alokasi Waktu', true), cell(`${totalJp} JP`, true, true), cell('', true), cell('', true)],
        }),
      ],
    });
    const center = (text: string, size: number, bold = false) =>
      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text, size, bold, font: 'Times New Roman' })] });
    const left = (text: string) =>
      new Paragraph({ children: [new TextRun({ text, size: 22, font: 'Times New Roman' })] });
    const doc = new Document({
      sections: [
        {
          properties: { page: { size: { orientation: PageOrientation.LANDSCAPE } } },
          children: [
            center(previewTitle, 28, true),
            center(identity.namaSekolah || '', 24, true),
            left(`Mata Pelajaran : ${identity.mataPelajaran}`),
            left(`Kelas/Fase     : ${identity.kelasFase}`),
            left(`Tahun Ajaran   : ${identity.tahunAjaran}`),
            new Paragraph({ text: '' }),
            table,
            new Paragraph({ text: '' }),
            left(`${identity.tempatTanggal}`),
            left(`Mengetahui, Kepala Sekolah                              Guru Mata Pelajaran`),
            new Paragraph({ text: '' }),
            new Paragraph({ text: '' }),
            new Paragraph({ text: '' }),
            left(`${identity.namaKepalaSekolah || '........................................'}                              ${identity.namaGuru || '........................................'}`),
            left(`${identity.nipKepalaSekolah ? 'NIP. ' + identity.nipKepalaSekolah : ''}                              ${identity.nipGuru ? 'NIP. ' + identity.nipGuru : ''}`),
          ],
        },
      ],
    });
    const blob = await Packer.toBlob(doc);
    downloadBlob(blob, `${fileBase()}.docx`);
  };

  const identityFields: { key: keyof ProtaIdentity; label: string; placeholder?: string }[] = [
    { key: 'namaSekolah', label: 'Nama Sekolah' },
    { key: 'mataPelajaran', label: 'Mata Pelajaran' },
    { key: 'kelasFase', label: 'Kelas / Fase', placeholder: 'Contoh: IV / Fase B' },
    { key: 'tahunAjaran', label: 'Tahun Ajaran', placeholder: 'Contoh: 2026/2027' },
    { key: 'namaGuru', label: 'Nama Guru' },
    { key: 'nipGuru', label: 'NIP Guru (opsional)' },
    { key: 'namaKepalaSekolah', label: 'Nama Kepala Sekolah' },
    { key: 'nipKepalaSekolah', label: 'NIP Kepala Sekolah (opsional)' },
    { key: 'tempatTanggal', label: 'Tempat, Tanggal Tanda Tangan', placeholder: 'Contoh: Tangerang, 13 Juli 2026' },
  ];

  return (
    <div className="space-y-6">
      <style>{`@media print { @page { size: A4 landscape; margin: 10mm; } }`}</style>

      {/* Kepala fitur */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 no-print">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-700 text-white flex items-center justify-center">
              <CalendarRange className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Prota dan Promes</h2>
              <p className="text-xs text-slate-500">
                Satu kali input, jadi Program Tahunan dan Program Semester per semester. {savedText}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetDraft}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Buat Baru
          </button>
        </div>

        {/* Ringkasan */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
          {[
            { label: 'Total JP Prota (1 Tahun)', value: `${totals.total} JP` },
            { label: 'Total JP Semester Ganjil', value: `${totals.ganjil} JP` },
            { label: 'Total JP Semester Genap', value: `${totals.genap} JP` },
            { label: 'Jumlah TP / Materi', value: String(totals.jumlahTp) },
          ].map((s) => (
            <div key={s.label} className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
              <p className="text-[11px] font-semibold text-blue-700 uppercase tracking-wide">{s.label}</p>
              <p className="text-xl font-bold text-slate-900 mt-0.5" data-testid={`ringkasan-${s.label}`}>{s.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Identitas */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 no-print">
        <h3 className="text-sm font-bold text-slate-900 mb-4">Identitas Dokumen</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {identityFields.map((f) => (
            <div key={f.key}>
              <label className={labelCls}>{f.label}</label>
              <input
                className={inputCls}
                value={identity[f.key]}
                placeholder={f.placeholder || ''}
                onChange={(e) => setIdentity({ [f.key]: e.target.value } as Partial<ProtaIdentity>)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Editor baris */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-sm font-bold text-slate-900">Isi Program (CP, TP, Materi, dan Alokasi Waktu)</h3>
          <button
            type="button"
            onClick={addRow}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Baris
          </button>
        </div>
        <div className="overflow-x-auto -mx-5 px-5 sm:mx-0 sm:px-0">
          <table className="min-w-[1080px] w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 text-left text-xs text-slate-600">
                <th className="border border-slate-200 px-2 py-2 w-10">No</th>
                <th className="border border-slate-200 px-2 py-2 w-28">Semester</th>
                <th className="border border-slate-200 px-2 py-2">Capaian Pembelajaran (CP)</th>
                <th className="border border-slate-200 px-2 py-2">Tujuan Pembelajaran (TP)</th>
                <th className="border border-slate-200 px-2 py-2 w-44">Materi Pokok</th>
                <th className="border border-slate-200 px-2 py-2 w-20">JP</th>
                <th className="border border-slate-200 px-2 py-2 w-44">Bulan/Minggu</th>
                <th className="border border-slate-200 px-2 py-2 w-36">Keterangan</th>
                <th className="border border-slate-200 px-2 py-2 w-24">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.id} className="align-top">
                  <td className="border border-slate-200 px-2 py-2 text-center text-slate-500">{i + 1}</td>
                  <td className="border border-slate-200 px-2 py-2">
                    <select
                      className={inputCls}
                      value={r.semester}
                      onChange={(e) => setRow(r.id, { semester: e.target.value as Semester })}
                      aria-label={`Semester baris ${i + 1}`}
                    >
                      <option value="Ganjil">Ganjil</option>
                      <option value="Genap">Genap</option>
                    </select>
                  </td>
                  <td className="border border-slate-200 px-2 py-2">
                    <textarea className={inputCls} rows={2} value={r.cp} onChange={(e) => setRow(r.id, { cp: e.target.value })} aria-label={`CP baris ${i + 1}`} />
                  </td>
                  <td className="border border-slate-200 px-2 py-2">
                    <textarea className={inputCls} rows={2} value={r.tp} onChange={(e) => setRow(r.id, { tp: e.target.value })} aria-label={`TP baris ${i + 1}`} />
                  </td>
                  <td className="border border-slate-200 px-2 py-2">
                    <textarea className={inputCls} rows={2} value={r.materi} onChange={(e) => setRow(r.id, { materi: e.target.value })} aria-label={`Materi baris ${i + 1}`} />
                  </td>
                  <td className="border border-slate-200 px-2 py-2">
                    <input
                      type="number"
                      min={0}
                      className={inputCls}
                      value={r.jp}
                      onChange={(e) => setRow(r.id, { jp: Number(e.target.value) || 0 })}
                      aria-label={`JP baris ${i + 1}`}
                    />
                  </td>
                  <td className="border border-slate-200 px-2 py-2">
                    <input className={inputCls} value={r.pelaksanaan} placeholder="Contoh: Juli, minggu ke-3" onChange={(e) => setRow(r.id, { pelaksanaan: e.target.value })} aria-label={`Pelaksanaan baris ${i + 1}`} />
                  </td>
                  <td className="border border-slate-200 px-2 py-2">
                    <input className={inputCls} value={r.keterangan} onChange={(e) => setRow(r.id, { keterangan: e.target.value })} aria-label={`Keterangan baris ${i + 1}`} />
                  </td>
                  <td className="border border-slate-200 px-2 py-2">
                    <div className="flex items-center gap-1">
                      <button type="button" title="Naikkan baris" onClick={() => moveRow(i, -1)} className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-md">
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button type="button" title="Turunkan baris" onClick={() => moveRow(i, 1)} className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-md">
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button type="button" title="Hapus baris" onClick={() => removeRow(r.id)} className="p-1.5 text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-md">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={9} className="border border-slate-200 px-4 py-8 text-center text-sm text-slate-500">
                    Belum ada baris. Klik Tambah Baris untuk mulai mengisi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pratinjau dan ekspor */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 prota-preview-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 no-print">
          <h3 className="text-sm font-bold text-slate-900 inline-flex items-center gap-2">
            <Eye className="w-4 h-4 text-blue-700" /> Pratinjau Dokumen
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex bg-slate-100 rounded-lg p-1">
              {(
                [
                  { key: 'prota', label: 'Prota' },
                  { key: 'promes-ganjil', label: 'Promes Ganjil' },
                  { key: 'promes-genap', label: 'Promes Genap' },
                ] as const
              ).map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setPreviewMode(m.key)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
                    previewMode === m.key ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg">
              <Printer className="w-3.5 h-3.5" /> Cetak / PDF
            </button>
            <button type="button" onClick={exportWord} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg">
              <FileDown className="w-3.5 h-3.5" /> Word
            </button>
            <button type="button" onClick={exportExcel} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg">
              <FileSpreadsheet className="w-3.5 h-3.5" /> Excel
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[900px] font-times text-black bg-white p-2" id="prota-print-area">
            <h3 className="text-center font-bold text-lg leading-tight">{previewTitle}</h3>
            <p className="text-center font-bold text-base leading-tight">{identity.namaSekolah}</p>
            <div className="mt-4 text-sm leading-relaxed">
              <p>Mata Pelajaran : {identity.mataPelajaran}</p>
              <p>Kelas/Fase : {identity.kelasFase}</p>
              <p>Tahun Ajaran : {identity.tahunAjaran}</p>
            </div>
            <table className="w-full border-collapse mt-3 text-[13px]">
              <thead>
                <tr>
                  {['No', 'Semester', 'Capaian Pembelajaran (CP)', 'Tujuan Pembelajaran (TP)', 'Materi Pokok', 'Alokasi Waktu (JP)', 'Bulan/Minggu Pelaksanaan', 'Keterangan'].map(
                    (h) => (
                      <th key={h} className="border border-black px-2 py-1.5 text-center font-bold align-middle">
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {previewRows.map((r, i) => (
                  <tr key={r.id} className="align-top">
                    <td className="border border-black px-2 py-1.5 text-center">{i + 1}</td>
                    <td className="border border-black px-2 py-1.5 text-center">{r.semester}</td>
                    <td className="border border-black px-2 py-1.5">{r.cp || '-'}</td>
                    <td className="border border-black px-2 py-1.5">{r.tp || '-'}</td>
                    <td className="border border-black px-2 py-1.5">{r.materi || '-'}</td>
                    <td className="border border-black px-2 py-1.5 text-center">{Number(r.jp) || 0}</td>
                    <td className="border border-black px-2 py-1.5">{r.pelaksanaan || '-'}</td>
                    <td className="border border-black px-2 py-1.5">{r.keterangan || '-'}</td>
                  </tr>
                ))}
                {previewRows.length === 0 && (
                  <tr>
                    <td colSpan={8} className="border border-black px-2 py-4 text-center">
                      Belum ada data untuk semester ini.
                    </td>
                  </tr>
                )}
                <tr className="font-bold">
                  <td colSpan={5} className="border border-black px-2 py-1.5 text-right">
                    Total Alokasi Waktu
                  </td>
                  <td className="border border-black px-2 py-1.5 text-center">
                    {previewRows.reduce((a, r) => a + (Number(r.jp) || 0), 0)} JP
                  </td>
                  <td colSpan={2} className="border border-black px-2 py-1.5"></td>
                </tr>
              </tbody>
            </table>

            <div className="mt-8 text-sm">
              <p className="text-right pr-10">{identity.tempatTanggal}</p>
              <div className="flex justify-between mt-2">
                <div className="w-72">
                  <p>Mengetahui,</p>
                  <p>Kepala Sekolah</p>
                  <div className="h-20"></div>
                  <p className="font-bold underline">{identity.namaKepalaSekolah || '........................................'}</p>
                  {identity.nipKepalaSekolah && <p>NIP. {identity.nipKepalaSekolah}</p>}
                </div>
                <div className="w-72">
                  <p>&nbsp;</p>
                  <p>Guru Mata Pelajaran</p>
                  <div className="h-20"></div>
                  <p className="font-bold underline">{identity.namaGuru || '........................................'}</p>
                  {identity.nipGuru && <p>NIP. {identity.nipGuru}</p>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
