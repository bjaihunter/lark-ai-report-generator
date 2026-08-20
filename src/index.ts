import $ from 'jquery';
import { bitable } from '@lark-base-open/js-sdk';
import './index.scss';

/**
 * AI 周报生成器（Weekly Report Generator）
 * 飞书多维表格边栏插件
 * 功能：从当前数据表读取记录数据，生成结构化周报
 *  - 支持选择数据表
 *  - 读取记录字段数据
 *  - 生成 Markdown 格式周报（可直接粘贴到飞书文档）
 *  - 一键复制到剪贴板
 */

interface TableMeta {
  id: string;
  name: string;
}

interface FieldMeta {
  id: string;
  name: string;
  type?: number;
}

function escapeHtml(str: string): string {
  return String(str ?? '').replace(/[&<>"']/g, (c: string) => {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!;
  });
}

function formatValue(v: any): string {
  if (v === null || v === undefined) return '';
  if (Array.isArray(v)) return v.map(formatValue).join(', ');
  if (typeof v === 'object') {
    if (v.text !== undefined) return String(v.text);
    if (v.name !== undefined) return String(v.name);
    if (v.value !== undefined) return String(v.value);
    try { return JSON.stringify(v); } catch { return ''; }
  }
  return String(v);
}

function setBtnDisabled(selector: string, disabled: boolean) {
  $(selector).prop('disabled', disabled);
}

$(async function () {
  const [tableList, selection] = await Promise.all([
    bitable.base.getTableMetaList(),
    bitable.base.getSelection(),
  ]);

  const optionsHtml = tableList
    .map((table: TableMeta) => `<option value="${table.id}">${table.name}</option>`)
    .join('');
  $('#tableSelect').append(optionsHtml).val(selection.tableId!);

  async function loadFields() {
    const tableId = $('#tableSelect').val() as string;
    if (!tableId) return;
    try {
      const table = await bitable.base.getTableById(tableId);
      const fields = await table.getFieldMetaList();
      // 渲染字段多选（默认全选，最多显示 12 个）
      const shown = fields.slice(0, 12);
      const checkboxHtml = shown
        .map((f: FieldMeta) => `<div class="form-check form-check-inline"><input class="form-check-input field-chk" type="checkbox" value="${f.id}" id="fld-${f.id}" checked><label class="form-check-label" for="fld-${f.id}">${escapeHtml(f.name)}</label></div>`)
        .join('');
      $('#fieldList').html(checkboxHtml || '<span class="text-muted">无字段</span>');
      $('#fieldCount').text(`共 ${fields.length} 个字段（默认展示前 12 个）`);
      (window as any)._reportTable = table;
      (window as any)._reportFields = fields;
    } catch (e: any) {
      $('#fieldList').html('<span class="text-danger">字段加载失败</span>');
    }
  }

  $('#tableSelect').on('change', loadFields);
  await loadFields();

  // 生成周报
  $('#btnGenerate').on('click', async function () {
    const table = (window as any)._reportTable;
    const fields = (window as any)._reportFields as FieldMeta[] | undefined;
    if (!table) { alert('请先选择数据表'); return; }

    const selectedFieldIds = $('.field-chk:checked').map(function () { return $(this).val(); }).get() as string[];
    if (selectedFieldIds.length === 0) { alert('请至少选择一个字段'); return; }

    setBtnDisabled('#btnGenerate', true);
    $('#output').html('<span class="text-muted">⏳ 正在读取数据并生成周报...</span>');
    try {
      // 读取记录
      const recordList = await table.getRecordList({ pageSize: 100 });
      const records = Array.from(recordList);

      // 构建周报
      const lines: string[] = [];
      lines.push(`# 周报 - ${new Date().toLocaleDateString('zh-CN')}`);
      lines.push('');
      lines.push(`**数据来源**：${$('#tableSelect option:selected').text()}`);
      lines.push(`**记录数量**：${records.length}`);
      lines.push('');

      // 按字段汇总
      const fieldNames = (fields || []).filter((f) => selectedFieldIds.includes(f.id));
      for (const f of fieldNames) {
        lines.push(`## ${f.name}`);
        lines.push('');
        const values = records
          .map((r: any) => {
            try {
              const cell = r.getCellValue ? r.getCellValue(f.id) : null;
              return cell !== undefined && cell !== null ? formatValue(cell) : '';
            } catch { return ''; }
          })
          .filter((v: string) => v !== '');
        if (values.length === 0) {
          lines.push('- （无数据）');
        } else {
          const unique = Array.from(new Set(values)).slice(0, 10);
          unique.forEach((v) => lines.push(`- ${v}`));
          if (values.length > unique.length) {
            lines.push(`- ... 共 ${values.length} 条值`);
          }
        }
        lines.push('');
      }

      // 总结
      lines.push(`## 总结`);
      lines.push('');
      lines.push(`本周共处理 **${records.length}** 条记录，涉及 **${fieldNames.length}** 个维度字段。以上为数据概览，详细分析可基于多维表格仪表盘进行。`);
      lines.push('');
      lines.push(`> 由「AI 周报生成器」插件自动生成 · ${new Date().toLocaleString('zh-CN')}`);

      const report = lines.join('\n');
      $('#output').text(report);

      // 保存到全局供复制
      (window as any)._generatedReport = report;
      $('#btnCopy').prop('disabled', false);
    } catch (e: any) {
      $('#output').html(`<span class="text-danger">生成失败：${escapeHtml(e?.message || String(e))}</span>`);
    } finally {
      setBtnDisabled('#btnGenerate', false);
    }
  });

  // 复制到剪贴板
  $('#btnCopy').on('click', async function () {
    const report = (window as any)._generatedReport as string | undefined;
    if (!report) return;
    try {
      await navigator.clipboard.writeText(report);
      $('#copyHint').text('✅ 已复制！可直接粘贴到飞书文档/聊天');
    } catch {
      // 降级：textarea 方式
      const ta = document.createElement('textarea');
      ta.value = report;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      $('#copyHint').text('✅ 已复制！可直接粘贴到飞书文档/聊天');
    }
  });
});
