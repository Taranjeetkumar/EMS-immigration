'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { CircularProgress, Box } from '@mui/material';

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, loadUser } = useAuthStore();

  useEffect(() => {
    const checkAuth = async () => {
      await loadUser();
      if (isAuthenticated) {
        router.push('/dashboard');
      } else {
        router.push('/login');
      }
    };
    checkAuth();
  }, [isAuthenticated, loadUser, router]);

  return (
    <Box className="flex items-center justify-center h-screen">
      <CircularProgress size={48} />
    </Box>
  );
}
