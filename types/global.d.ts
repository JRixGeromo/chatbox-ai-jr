// global.d.ts
declare global {
  interface Window {
    jspdf: {
      jsPDF: typeof import('jspdf').jsPDF
    }
  }
}

export {}
