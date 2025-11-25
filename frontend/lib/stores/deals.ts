// Shared in-memory deals store for demo
// In production, this would be replaced with Supabase

export interface Deal {
    id: string;
    name: string;
    stage: string;
    company_ticker?: string | null;
    deal_value?: number | null;
    deal_type?: string | null;
    sector?: string | null;
    status: string;
    user_id: string;
    created_at: string;
    updated_at: string;
}

// Initialize with sample deals
const initialDeals: Deal[] = [
    {
        id: '1',
        name: 'Project Atlas - Tech Unicorn IPO',
        stage: 'mandate',
        company_ticker: 'ATLS',
        deal_value: 15000000000,
        deal_type: 'IPO',
        sector: 'Technology',
        status: 'Active',
        user_id: 'demo-user',
        created_at: new Date('2024-01-15').toISOString(),
        updated_at: new Date('2024-01-20').toISOString(),
    },
    {
        id: '2',
        name: 'Project Mercury - Healthcare M&A',
        stage: 'execution',
        company_ticker: 'MRC',
        deal_value: 8500000000,
        deal_type: 'M&A',
        sector: 'Healthcare',
        status: 'Active',
        user_id: 'demo-user',
        created_at: new Date('2024-02-01').toISOString(),
        updated_at: new Date('2024-02-15').toISOString(),
    },
    {
        id: '3',
        name: 'Project Phoenix - Energy Restructuring',
        stage: 'pitch',
        company_ticker: 'PHX',
        deal_value: 3200000000,
        deal_type: 'Restructuring',
        sector: 'Energy',
        status: 'Active',
        user_id: 'demo-user',
        created_at: new Date('2024-02-10').toISOString(),
        updated_at: new Date('2024-02-12').toISOString(),
    },
];

class DealsStore {
    private deals: Deal[] = [...initialDeals];

    getAll(): Deal[] {
        return this.deals;
    }

    create(deal: Omit<Deal, 'id' | 'created_at' | 'updated_at'>): Deal {
        const newDeal: Deal = {
            ...deal,
            id: Date.now().toString(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        };
        this.deals.push(newDeal);
        return newDeal;
    }

    getById(id: string): Deal | undefined {
        return this.deals.find(d => d.id === id);
    }

    update(id: string, updates: Partial<Deal>): Deal | null {
        const index = this.deals.findIndex(d => d.id === id);
        if (index === -1) return null;

        this.deals[index] = {
            ...this.deals[index],
            ...updates,
            updated_at: new Date().toISOString(),
        };
        return this.deals[index];
    }

    delete(id: string): boolean {
        const initialLength = this.deals.length;
        this.deals = this.deals.filter(d => d.id !== id);
        return this.deals.length < initialLength;
    }
}

// Singleton instance
export const dealsStore = new DealsStore();
