import { Routes } from '@angular/router';
import { LoginUser } from './pages/login-user/login-user';
import { authGuard } from './pages/auth-guard';
import { Nopermission } from './pages/nopermission/nopermission';
import { Dashboard } from './pages/dashboard/dashboard';
import { Createtickets } from './pages/createtickets/createtickets';
import { Assingedtickets } from './pages/assingedtickets/assingedtickets';
import { Chat } from './pages/chat/chat';
import { Createuser } from './pages/createuser/createuser';
import { Notfound } from './pages/notfound/notfound';

export const routes: Routes = [

    {
        path: '',
        redirectTo: 'login-user',
        pathMatch: 'full'
    },
    {
        path: 'login-user',
        component: LoginUser,
    },
    {
        path: 'dashboard',
        component:Dashboard,
        canActivate:[authGuard],
        data:{role:'Manager'}
    },
    {
        path: 'createtickets',
        component:Createtickets,
        canActivate:[authGuard],
        data:{role:'Manager'}
    },
    {
        path: 'assingedtickets',
        component:Assingedtickets,
        canActivate:[authGuard],
    },
    {
        path: 'chat',
        component:Chat,
        canActivate:[authGuard],

    },
    {
        path: 'createuser',
        component:Createuser,
        canActivate:[authGuard],
        data:{role:'Manager'}
    },
    
    {
        path: 'nopermission',
        component:Nopermission,
    },
    {
        path: '**',
        component:Notfound,
    }

    
];
