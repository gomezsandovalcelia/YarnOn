import { createBrowserRouter, createRoutesFromElements, RouterProvider, Navigate, Route } from 'react-router-dom'
import { AppFrame, PlainLayout } from './components/AppFrame'
import { TabsLayout } from './components/TabsLayout'
import { AuthProvider, GuestOnly, RequireAuth } from './data/AuthContext'
import { Onboarding } from './screens/onboarding/Onboarding'
import { Register } from './screens/auth/Register'
import { Login } from './screens/auth/Login'
import { IsNewQuestion } from './screens/intro/IsNewQuestion'
import { BeginnerGuide } from './screens/intro/BeginnerGuide'
import { Home } from './screens/home/Home'
import { PostDetail } from './screens/post/PostDetail'
import { EditPost } from './screens/post/EditPost'
import { AddPost } from './screens/post/AddPost'
import { AddResult } from './screens/post/AddResult'
import { EditResult } from './screens/post/EditResult'
import { AskQuestion } from './screens/questions/AskQuestion'
import { MyQuestions } from './screens/questions/MyQuestions'
import { QuestionDetail } from './screens/questions/QuestionDetail'
import { Notifications } from './screens/notifications/Notifications'
import { Search } from './screens/search/Search'
import { Saved } from './screens/saved/Saved'
import { Settings } from './screens/profile/Settings'
import { Profile } from './screens/profile/Profile'
import { UserProfile } from './screens/profile/UserProfile'
import { PatternGuide } from './screens/patterns/PatternGuide'
import { ComingSoon } from './screens/ComingSoon'
import { Landing } from './screens/landing/Landing'
import { ErrorScreen, NotFound } from './screens/NotFound'

const router = createBrowserRouter(createRoutesFromElements(
        <Route errorElement={<ErrorScreen />}>
          <Route path="/" element={<Landing />} />
          <Route path="/app" element={<AppFrame />}>
            <Route element={<GuestOnly />}>
              <Route index element={<Navigate to="onboarding" replace />} />
              <Route element={<PlainLayout />}>
                <Route path="onboarding" element={<Onboarding />} />
                <Route path="registro" element={<Register />} />
                <Route path="login" element={<Login />} />
              </Route>
            </Route>
            <Route element={<RequireAuth />}>
            <Route element={<PlainLayout />}>
              <Route path="bienvenida" element={<IsNewQuestion />} />
              <Route path="guia" element={<BeginnerGuide />} />
            </Route>
            <Route element={<TabsLayout />}>
              <Route path="inicio" element={<Home />} />
              <Route path="buscar" element={<Search />} />
              <Route path="guardados" element={<Saved />} />
              <Route path="perfil" element={<Profile />} />
              <Route path="notificaciones" element={<Notifications />} />
              <Route path="publicacion/:id" element={<PostDetail />} />
              <Route path="publicacion/:id/editar" element={<EditPost />} />
              <Route path="publicacion/:id/resultado" element={<AddResult />} />
              <Route path="publicacion/:id/preguntar" element={<AskQuestion />} />
              <Route path="resultado/:id" element={<EditResult />} />
              <Route path="duda/:id" element={<QuestionDetail />} />
              <Route path="usuario/:id" element={<UserProfile />} />
              <Route path="publicar" element={<AddPost />} />
              <Route path="perfil/ajustes" element={<Settings />} />
              <Route path="perfil/dudas" element={<MyQuestions />} />
              <Route path="perfil/guia" element={<BeginnerGuide fromProfile />} />
              <Route path="patrones" element={<PatternGuide />} />
              <Route path="proximamente" element={<ComingSoon />} />
            </Route>
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
))

export function App() {
  return <AuthProvider><RouterProvider router={router} /></AuthProvider>
}
