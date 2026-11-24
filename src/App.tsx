import { createBrowserRouter, createRoutesFromElements, RouterProvider, Navigate, Route } from 'react-router-dom'
import { PhoneFrame } from './components/PhoneFrame'
import { AuthProvider, RequireAuth } from './data/AuthContext'
import { Onboarding } from './screens/onboarding/Onboarding'
import { Register } from './screens/auth/Register'
import { Login } from './screens/auth/Login'
import { IsNewQuestion } from './screens/intro/IsNewQuestion'
import { BeginnerGuide } from './screens/intro/BeginnerGuide'
import { Home } from './screens/home/Home'
import { PostDetail } from './screens/post/PostDetail'
import { EditPost } from './screens/post/EditPost'
import { AddPost } from './screens/post/AddPost'
import { Search } from './screens/search/Search'
import { Saved } from './screens/saved/Saved'
import { Settings } from './screens/profile/Settings'
import { Profile } from './screens/profile/Profile'
import { ComingSoon } from './screens/ComingSoon'
import { Landing } from './screens/landing/Landing'

const router = createBrowserRouter(createRoutesFromElements(
        <>
          <Route path="/" element={<Landing />} />
          <Route path="/app" element={<PhoneFrame />}>
            <Route index element={<Navigate to="onboarding" replace />} />
            <Route path="onboarding" element={<Onboarding />} />
            <Route path="registro" element={<Register />} />
            <Route path="login" element={<Login />} />
            <Route element={<RequireAuth />}>
            <Route path="bienvenida" element={<IsNewQuestion />} />
            <Route path="guia" element={<BeginnerGuide />} />
            <Route path="inicio" element={<Home />} />
            <Route path="publicacion/:id" element={<PostDetail />} />
            <Route path="publicacion/:id/editar" element={<EditPost />} />
            <Route path="publicar" element={<AddPost />} />
            <Route path="buscar" element={<Search />} />
            <Route path="guardados" element={<Saved />} />
            <Route path="perfil/ajustes" element={<Settings />} />
            <Route path="perfil" element={<Profile />} />
            <Route path="perfil/guia" element={<BeginnerGuide fromProfile />} />
            <Route path="proximamente" element={<ComingSoon />} />
            </Route>
          </Route>
        </>
))

export function App() {
  return <AuthProvider><RouterProvider router={router} /></AuthProvider>
}
