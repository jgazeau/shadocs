import {
  addElementToModal,
  displayModal,
  getFirstAncestorByClass,
} from '../theme/modules/helpers.min.js';

// VARS //
// MAIN //
let mermaidConfig = {
  startOnLoad: false,
  securityLevel: 'loose',
  logLevel: 'fatal',
  theme: 'dark',
};
document.addEventListener('DOMContentLoaded', async function () {
  mermaid.initialize(mermaidConfig);
  await renderMermaids();
});
// Render all mermaid graphs of the page
async function renderMermaids() {
  let divm = document.getElementsByClassName('mermaid-source');
  for (let i = 0; i < divm.length; i++) {
    let mermaidWrapper = getFirstAncestorByClass(divm[i], 'mermaid-wrapper');
    const mermaidId = `mermaid${i}`;
    const graphDefinition = divm[i].textContent;
    mermaidWrapper.id = mermaidId;
    await renderMermaid(mermaidId, graphDefinition);
  }
}
async function renderMermaid(mermaidId, graphDefinition) {
  const mermaidSvgId = `${mermaidId}-svg`;
  const mermaidWrapper = document.getElementById(mermaidId);
  const mermaidFragment = document.createDocumentFragment();
  const mermaidContainer = document.createElement('div');
  const mermaidSvgExport = document.createElement('a');
  const mermaidSvgExportIcon = document.createElement('i');
  mermaidContainer.classList.add(
    'mermaid-container',
    'is-flex',
    'is-justify-content-center',
    'is-align-items-center',
  );
  mermaidSvgExport.classList.add('is-action-button');
  mermaidSvgExportIcon.classList.add('fa-solid', 'fa-download');
  mermaidSvgExport.id = `${mermaidId}-export-svg`;
  mermaidSvgExport.title = svgDownloadLabel;
  mermaidFragment.appendChild(mermaidContainer);
  mermaidContainer.appendChild(mermaidSvgExport);
  mermaidSvgExport.appendChild(mermaidSvgExportIcon);
  mermaidWrapper.appendChild(mermaidFragment);
  try {
    const { svg, bindFunctions } = await mermaid.render(
      mermaidSvgId,
      graphDefinition,
    );
    mermaidContainer.insertAdjacentHTML('afterbegin', svg);
    bindFunctions?.(mermaidContainer);
    let mermaidRendered = document.getElementById(mermaidSvgId);
    let svgBlob = new Blob([mermaidRendered.outerHTML], {
      type: 'image/svg+xml;charset=utf-8',
    });
    URL.revokeObjectURL(mermaidSvgExport.href);
    mermaidSvgExport.href = URL.createObjectURL(svgBlob);
    mermaidSvgExport.download = `${mermaidId}.svg`;
    mermaidRendered.classList.toggle('mermaid-svg', true);
    mermaidRendered.classList.toggle('is-modal', true);
    mermaidRendered.addEventListener('click', function (e) {
      if (!e.target.closest('a')) {
        let el = this.cloneNode(true);
        addElementToModal(el);
        displayModal();
      }
    });
    mermaidSvgExport.classList.toggle('is-hidden', false);
    mermaidWrapper.classList.toggle('is-loading', false);
  } catch (error) {
    const ed = document.createElement('div');
    ed.classList.add('notification', 'is-danger');
    ed.textContent = error.shortMessage || error.message || String(error);
    ed.id = `${mermaidId}-error`;
    mermaidSvgExport.classList.toggle('is-hidden', true);
    mermaidWrapper.classList.toggle('is-loading', false);
    mermaidContainer.insertAdjacentElement('afterbegin', ed);
  }
}
