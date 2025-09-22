import { useAuth } from '@/contexts/AuthContext';
import { Redirect, Slot } from 'expo-router';

export default function _layout() {

    const { user, signOut, isLoading } = useAuth();
    console.log("User in layout:", user);
    if(user === null && !isLoading) {
        return <Redirect href="/sign-in" />;
    }


    return <Slot />
  
}