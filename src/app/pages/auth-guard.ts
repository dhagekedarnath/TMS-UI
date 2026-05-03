import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  
  const router = inject(Router);

  const userJson = localStorage.getItem('user');
  if (!userJson) {
    router.navigate(['/login-user']);
    return false;
  }
  
  const user = JSON.parse(userJson);
  const requiredRole = route.data['role'];

  if(!requiredRole) return true;

  if(typeof user.role==='string'){
    if (user.role === requiredRole) return true;
    
    router.navigate(['/nopermission']);
    return false;
  }

  if(Array.isArray(requiredRole)){
    if (requiredRole.includes(user.role)) return true;
    return false;
  }
  return false;
};
