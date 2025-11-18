import React, { useState } from 'react';
import type { Participant, Expense, Transaction, Category } from '../types';
import Modal from './Modal';
import Button from './Button';
import AdBanner from './AdBanner';

// Declare the external libraries as global variables for TypeScript
declare const jspdf: any;
declare const docx: any;

interface SummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  participants: Participant[];
  expenses: Expense[];
  transactions: Transaction[];
  categories: Category[];
  currency: string;
  formatCurrency: (amount: number, currencyCode: string) => string;
}

const SummaryModal: React.FC<SummaryModalProps> = ({ isOpen, onClose, participants, expenses, transactions, categories, currency, formatCurrency }) => {
  const [copied, setCopied] = useState(false);

  const getParticipantName = (id: string) => participants.find(p => p.id === id)?.name || 'Unknown';
  const getCategoryName = (id: string) => categories.find(c => c.id === id)?.name || 'Unknown Category';

  const generateSummaryText = () => {
    let text = `--- Expense Summary (in ${currency}) ---\n\n`;
    
    text += "Participants:\n";
    participants.forEach(p => text += `- ${p.name}\n`);
    text += "\n";

    text += "Expenses:\n";
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    expenses.forEach(e => {
        text += `- ${e.description} (${getCategoryName(e.categoryId)}): ${formatCurrency(e.amount, currency)} (Paid by ${getParticipantName(e.paidById)}) - Logged on ${new Date(e.createdAt).toLocaleString()}\n`;
    });
    text += `Total: ${formatCurrency(total, currency)}\n\n`;

    text += "--- Category Breakdown ---\n";
    const categoryTotals = new Map<string, number>();
    expenses.forEach(exp => {
      categoryTotals.set(exp.categoryId, (categoryTotals.get(exp.categoryId) || 0) + exp.amount);
    });

    if (categoryTotals.size > 0) {
        categories.forEach(category => {
            if(categoryTotals.has(category.id)) {
                const categoryTotal = categoryTotals.get(category.id) || 0;
                text += `- ${category.name}: ${formatCurrency(categoryTotal, currency)}\n`;
            }
        });
    } else {
        text += "No expenses to categorize.\n";
    }
    text += "\n";


    text += "--- Who Owes Whom ---\n";
    if (transactions.length > 0) {
        transactions.forEach(t => {
            text += `- ${getParticipantName(t.fromId)} owes ${getParticipantName(t.toId)} ${formatCurrency(t.amount, currency)}\n`;
        });
    } else {
        text += "Everyone is settled up!\n";
    }

    return text;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateSummaryText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const handleDownloadCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    // Expenses
    csvContent += "Expenses\n";
    csvContent += "Description,Category,Amount,Currency,Paid By,Date\n";
    expenses.forEach(e => {
      const row = [
        `"${e.description.replace(/"/g, '""')}"`,
        getCategoryName(e.categoryId),
        e.amount,
        currency,
        getParticipantName(e.paidById),
        new Date(e.createdAt).toLocaleString()
      ].join(',');
      csvContent += row + "\n";
    });
    
    csvContent += "\n";
    
    // Balances
    csvContent += "Balances to Settle\n";
    csvContent += "From,To,Amount,Currency\n";
    transactions.forEach(t => {
        const row = [
            getParticipantName(t.fromId),
            getParticipantName(t.toId),
            t.amount,
            currency
        ].join(',');
        csvContent += row + "\n";
    });

    const blob = new Blob([csvContent.substring("data:text/csv;charset=utf-8,".length)], { type: 'text/csv' });
    triggerDownload(blob, 'splitly-summary.csv');
  };

  const handleDownloadPDF = () => {
    if (typeof jspdf === 'undefined' || typeof jspdf.jsPDF === 'undefined') {
        console.error("jspdf library not found. Make sure it's loaded.");
        alert("Could not generate PDF document. The library is missing.");
        return;
    }
    const { jsPDF } = jspdf;
    const doc = new jsPDF();

    if (typeof (doc as any).autoTable !== 'function') {
        console.error("jspdf-autotable plugin not found. Make sure it's loaded after jspdf.");
        alert("Could not generate PDF table. The autotable plugin is missing.");
        return;
    }

    doc.text("Splitly Lite - Expense Summary", 14, 16);
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 22);
    
    // Expenses table
    (doc as any).autoTable({
        startY: 30,
        head: [['Description', 'Category', 'Amount', 'Paid By', 'Date']],
        body: expenses.map(e => [
            e.description,
            getCategoryName(e.categoryId),
            formatCurrency(e.amount, currency),
            getParticipantName(e.paidById),
            new Date(e.createdAt).toLocaleDateString()
        ]),
    });
    
    // Balances table
    (doc as any).autoTable({
        head: [['Who Owes', 'Who is Owed', 'Amount']],
        body: transactions.map(t => [
            getParticipantName(t.fromId),
            getParticipantName(t.toId),
            formatCurrency(t.amount, currency)
        ]),
        didDrawPage: (data: any) => {
            doc.text('Balances to Settle', data.settings.margin.left, data.cursor.y - 10);
        }
    });

    doc.save('splitly-summary.pdf');
  };

  const handleDownloadDocx = () => {
     if (typeof docx === 'undefined') {
        console.error("docx library not found. Make sure it's loaded.");
        alert("Could not generate Word document. The library is missing.");
        return;
    }

    const doc = new docx.Document({
        sections: [{
            children: [
                new docx.Paragraph({ text: "Splitly Lite - Expense Summary", heading: docx.HeadingLevel.TITLE }),
                new docx.Paragraph({ text: `Generated on: ${new Date().toLocaleString()}`, style: "IntenseQuote" }),
                
                new docx.Paragraph({ text: "Expenses", heading: docx.HeadingLevel.HEADING_1 }),
                new docx.Table({
                    rows: [
                        new docx.TableRow({
                            children: ['Description', 'Category', 'Amount', 'Paid By'].map(header => new docx.TableCell({ children: [new docx.Paragraph({ text: header, bold: true })] }))
                        }),
                        ...expenses.map(e => new docx.TableRow({
                            children: [
                                new docx.TableCell({ children: [new docx.Paragraph(e.description)] }),
                                new docx.TableCell({ children: [new docx.Paragraph(getCategoryName(e.categoryId))] }),
                                new docx.TableCell({ children: [new docx.Paragraph(formatCurrency(e.amount, currency))] }),
                                new docx.TableCell({ children: [new docx.Paragraph(getParticipantName(e.paidById))] }),
                            ]
                        }))
                    ],
                    width: { size: 100, type: docx.WidthType.PERCENTAGE }
                }),

                new docx.Paragraph({ text: "Balances to Settle", heading: docx.HeadingLevel.HEADING_1 }),
                new docx.Table({
                    rows: [
                         new docx.TableRow({
                            children: ['Who Owes', 'Who is Owed', 'Amount'].map(header => new docx.TableCell({ children: [new docx.Paragraph({ text: header, bold: true })] }))
                        }),
                         ...transactions.map(t => new docx.TableRow({
                            children: [
                                new docx.TableCell({ children: [new docx.Paragraph(getParticipantName(t.fromId))] }),
                                new docx.TableCell({ children: [new docx.Paragraph(getParticipantName(t.toId))] }),
                                new docx.TableCell({ children: [new docx.Paragraph(formatCurrency(t.amount, currency))] }),
                            ]
                        }))
                    ],
                    width: { size: 100, type: docx.WidthType.PERCENTAGE }
                }),
            ],
        }],
    });
    
    docx.Packer.toBlob(doc).then((blob: Blob) => {
        triggerDownload(blob, 'splitly-summary.docx');
    }).catch((err: any) => {
        console.error("Failed to generate .docx file:", err);
        alert("An error occurred while generating the Word document.");
    });
  };

  type ExportButtonProps = { 
    onClick: () => void; 
    children: React.ReactNode 
  };
  const ExportButton = ({ onClick, children }: ExportButtonProps) => (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-md font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
    >
      {children}
    </button>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
        <h3 className="text-xl font-bold leading-6 text-neutral-900 mb-4 text-center">Export Summary</h3>
        <div className="space-y-3">
             <Button onClick={handleCopy} className="w-full" variant="secondary">
                {copied ? 'Copied!' : 'Copy Summary as Text'}
            </Button>
            {/* FIX: Add children to ExportButton calls to fix missing property error. */}
            <ExportButton onClick={handleDownloadCSV}>
                <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9 4a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1zM9 8a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1zM9 12a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" /></svg>
                Download as CSV
            </ExportButton>
            <ExportButton onClick={handleDownloadDocx}>
                <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M2 5a2 2 0 012-2h8a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V5zm3.5 1a.5.5 0 000 1h5a.5.5 0 000-1h-5zM5 9a.5.5 0 000 1h5a.5.5 0 000-1h-5zM5 11a.5.5 0 000 1h2a.5.5 0 000-1h-2z" clipRule="evenodd" /></svg>
                Download as Word (.docx)
            </ExportButton>
             <ExportButton onClick={handleDownloadPDF}>
                <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10.75 2.75a.75.75 0 00-1.5 0v8.614L6.295 8.235a.75.75 0 10-1.09 1.03l4.25 4.5a.75.75 0 001.09 0l4.25-4.5a.75.75 0 00-1.09-1.03l-2.955 3.129V2.75z" /><path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" /></svg>
                Download as PDF
            </ExportButton>
        </div>
        <AdBanner
          title="Enjoying Splitly Lite?"
          description="Share with friends and manage group expenses anywhere!"
          cta="Share Now"
          className="mt-6"
        />
    </Modal>
  );
};

export default SummaryModal;
