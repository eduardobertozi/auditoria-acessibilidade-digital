import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AUDIT_TARGETS } from './config/targets.js';
import { runAuditPipeline } from './core/auditor.js';
import { analyzeAuditResults } from './core/analyzer.js';
import { generateMarkdownReport } from './reporters/markdownReporter.js';
import { generateAcademicReport } from './reporters/academicReporter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const OUTPUT_ROOT = path.join(PROJECT_ROOT, 'output');

async function main(): Promise<void> {
  console.log('===================================================================');
  console.log(' PIPELINE DE AUDITORIA WCAG 2.2 / eMAG & PERFORMANCE - PORTAIS BR ');
  console.log('===================================================================');
  console.log(`Alvos configurados: ${AUDIT_TARGETS.length}`);
  console.log(`Diretório de saída: ${OUTPUT_ROOT}`);

  const results = await runAuditPipeline(AUDIT_TARGETS, OUTPUT_ROOT);

  console.log('\n[ANALISADOR] Consolidando métricas, severidades e recomendações...');
  const analysis = analyzeAuditResults(results);

  const mdReportPath = await generateMarkdownReport(analysis, OUTPUT_ROOT);
  const academicReportPath = await generateAcademicReport(analysis, OUTPUT_ROOT);

  console.log('\n===================================================================');
  console.log(' RESUMO DA EXECUÇÃO');
  console.log('===================================================================');
  console.log(
    `Portais auditados com sucesso: ${analysis.totalAuditedSuccess}/${analysis.totalConfigured}`
  );
  console.log(
    `Violações por regra -> Críticas: ${analysis.totalsByRule.critical} | Sérias: ${analysis.totalsByRule.serious} | Moderadas: ${analysis.totalsByRule.moderate} | Menores: ${analysis.totalsByRule.minor} | Total: ${analysis.totalsByRule.total}`
  );
  console.log(
    `Elementos DOM afetados (nós): ${analysis.totalsByNode.total} (Críticos: ${analysis.totalsByNode.critical}, Sérios: ${analysis.totalsByNode.serious})`
  );
  console.log(`Tempo médio de Load: ${analysis.averages.loadMs} ms`);
  console.log(`Relatório técnico gerado: ${mdReportPath}`);
  console.log(`Documento PEX gerado:     ${academicReportPath}`);
  console.log('===================================================================\n');

  if (analysis.totalAuditedSuccess === 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error('\n[ERRO FATAL] Falha inesperada no pipeline de auditoria:', error);
  process.exit(1);
});
