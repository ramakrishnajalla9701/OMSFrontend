import * as XLSX from 'xlsx';
import { ProductOrder } from './productOrderService';
import { dateUtils } from './dateUtils';

export const exportToExcel = (orders: ProductOrder[], filename: string = 'ProductOrders') => {
  // Prepare data for Excel
  const excelData = orders.map(order => ({
    'PO Number': order.poNumber,
    'Customer Name': order.customerName,
    'Address': order.address,
    'Product Name': order.productName,
    'PO Date': dateUtils.formatForDisplay(order.poDate),
    'Completion Date': dateUtils.formatForDisplay(order.poCompletionDate),
    'Qty (Meters)': order.orderQuantityMeters,
    'Cost/Meter (PO)': `₹${order.costPerMeterPO.toFixed(2)}`,
    'Cost/Meter (Prod)': `₹${order.costPerMeterProduction.toFixed(2)}`,
    'Total PO Value': `₹${order.totalPOValue.toFixed(2)}`,
    'Status': order.currentStatus,
    'Meters Delivered': order.metersDelivered,
    'Amount Received': `₹${order.amountReceived.toFixed(2)}`,
    'Pending Amount': `₹${order.amountToBeReceived.toFixed(2)}`,
    'Comments': order.comments,
  }));

  // Create workbook and worksheet
  const worksheet = XLSX.utils.json_to_sheet(excelData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Product Orders');

  // Set column widths
  const columnWidths = [
    { wch: 12 }, // PO Number
    { wch: 18 }, // Customer Name
    { wch: 20 }, // Address
    { wch: 15 }, // Product Name
    { wch: 12 }, // PO Date
    { wch: 16 }, // Completion Date
    { wch: 12 }, // Qty
    { wch: 15 }, // Cost/Meter (PO)
    { wch: 18 }, // Cost/Meter (Prod)
    { wch: 16 }, // Total PO Value
    { wch: 12 }, // Status
    { wch: 15 }, // Meters Delivered
    { wch: 16 }, // Amount Received
    { wch: 16 }, // Pending Amount
    { wch: 20 }, // Comments
  ];
  worksheet['!cols'] = columnWidths;

  // Add freeze panes (header row)
  worksheet['!freeze'] = { xSplit: 0, ySplit: 1 };

  // Generate filename with timestamp
  const timestamp = new Date().toISOString().slice(0, 10);
  const excelFilename = `${filename}_${timestamp}.xlsx`;

  // Write file
  XLSX.writeFile(workbook, excelFilename);
};
