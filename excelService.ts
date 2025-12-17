import { Participant } from "./types";

export const parseExcelFile = async (file: File): Promise<Participant[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = window.XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const json = window.XLSX.utils.sheet_to_json(sheet);
        
        // Normalize data
        const participants: Participant[] = json.map((row: any, index: number) => ({
          id: row.id ? String(row.id) : `imp-${Date.now()}-${index}`,
          name: row.name || row['Name'] || row['姓名'] || `用户 ${index}`,
          department: row.department || row['Department'] || row['部门'] || '综合部',
          isWinner: false
        }));

        resolve(participants);
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (err) => reject(err);
    reader.readAsBinaryString(file);
  });
};