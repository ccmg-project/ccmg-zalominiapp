import { useState, useEffect } from 'react';
import { serviceContainer } from '@/services/ServiceContainer';
import { Essay, EssayGroup } from '@/types/Essay';

interface UseEssayServiceReturn {
    essays: Essay[];
    loading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
}

export const useEssayService = (group?: EssayGroup): UseEssayServiceReturn => {
    const [essays, setEssays] = useState<Essay[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchEssays = async () => {
        try {
            setLoading(true);
            setError(null);

            let data: Essay[];
            if (group) {
                data = await serviceContainer.essayService.getByGroup(group);
            } else {
                data = await serviceContainer.essayService.getAll();
            }

            setEssays(data);
        } catch (err) {
            console.error('Error fetching essays:', err);
            setError(err instanceof Error ? err.message : 'Không thể tải dữ liệu');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEssays();
    }, [group]);

    return {
        essays,
        loading,
        error,
        refetch: fetchEssays
    };
};
