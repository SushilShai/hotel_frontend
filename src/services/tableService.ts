export interface Table {
  id: string;
  tableNumber: string;
  name?: string; 
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'cleaning';
  section: string; // e.g. "Main Hall", "Garden"
  zone?: 'main_hall' | 'garden' | 'rooftop';
}

export interface TableStats {
  totalTables: number;
  available: number;
  occupied: number;
  reserved: number;
  totalCapacity: number;
}

// Mock Data
let mockTables: Table[] = [
  { id: 'T1', tableNumber: '1', name: 'T1', capacity: 4, status: 'available', section: 'Main Hall', zone: 'main_hall' },
  { id: 'T2', tableNumber: '2', name: 'T2', capacity: 2, status: 'occupied', section: 'Main Hall', zone: 'main_hall' },
  { id: 'T3', tableNumber: '3', name: 'T3', capacity: 6, status: 'reserved', section: 'Garden', zone: 'garden' },
  { id: 'T4', tableNumber: '4', name: 'T4', capacity: 4, status: 'available', section: 'Rooftop', zone: 'rooftop' }
];

export const fetchTables = async (): Promise<Table[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...mockTables]), 500);
  });
};

export const fetchTableStats = async (): Promise<TableStats> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                totalTables: mockTables.length,
                available: mockTables.filter(t => t.status === 'available').length,
                occupied: mockTables.filter(t => t.status === 'occupied').length,
                reserved: mockTables.filter(t => t.status === 'reserved').length,
                totalCapacity: mockTables.reduce((acc, curr) => acc + curr.capacity, 0)
            });
        }, 500);
    });
};

export const createTable = async (table: Omit<Table, 'id'>): Promise<Table> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newTable = { ...table, id: Math.random().toString(36).substr(2, 9) };
      mockTables = [newTable, ...mockTables];
      resolve(newTable);
    }, 500);
  });
};

export const updateTable = async (id: string, updates: Partial<Table>): Promise<Table> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const index = mockTables.findIndex(t => t.id === id);
      if (index !== -1) {
        mockTables[index] = { ...mockTables[index], ...updates };
        resolve(mockTables[index]);
      } else {
        reject(new Error('Table not found'));
      }
    }, 500);
  });
};

export const deleteTable = async (id: string): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      mockTables = mockTables.filter(t => t.id !== id);
      resolve();
    }, 500);
  });
};