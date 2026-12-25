/**
 * 주소와 페이지 연결 — 이 파일 한 곳에서만 한다 (1번 파트).
 *
 * 다른 파트는 이 파일을 고치지 않는다. 자기 페이지 파일(src/pages/…)의 내용만 바꾸면
 * 이미 연결된 주소에서 바로 보인다. 새 주소가 필요하면 1번 파트 담당에게 요청한다.
 */
import { createBrowserRouter } from 'react-router'
import { ROUTES } from '../constants/routes'
import { CommunityListPage } from '../pages/CommunityListPage'
import { CommunityPostDetailPage } from '../pages/CommunityPostDetailPage'
import { CommunityPostEditorPage } from '../pages/CommunityPostEditorPage'
import { ComparePage } from '../pages/ComparePage'
import { GamesPage } from '../pages/GamesPage'
import { LandingPage } from '../pages/LandingPage'
import { LocationPage } from '../pages/LocationPage'
import { LoginPage } from '../pages/LoginPage'
import { MapPage } from '../pages/MapPage'
import { MyPage } from '../pages/MyPage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { NotificationPage } from '../pages/NotificationPage'
import { RestaurantDetailPage } from '../pages/RestaurantDetailPage'
import { RestaurantListPage } from '../pages/RestaurantListPage'
import { ReviewEditorPage } from '../pages/ReviewEditorPage'
import { AppLayout } from './AppLayout'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: ROUTES.LANDING, element: <LandingPage /> },
      { path: ROUTES.LOCATION, element: <LocationPage /> },
      { path: ROUTES.MAP, element: <MapPage /> },
      { path: ROUTES.RESTAURANTS, element: <RestaurantListPage /> },
      { path: ROUTES.COMPARE, element: <ComparePage /> },
      { path: ROUTES.RESTAURANT_DETAIL, element: <RestaurantDetailPage /> },
      { path: ROUTES.GAMES, element: <GamesPage /> },
      { path: ROUTES.LOGIN, element: <LoginPage /> },
      { path: ROUTES.REVIEW_NEW, element: <ReviewEditorPage mode="new" /> },
      { path: ROUTES.REVIEW_EDIT, element: <ReviewEditorPage mode="edit" /> },
      { path: ROUTES.MY, element: <MyPage /> },
      { path: ROUTES.MY_NOTIFICATIONS, element: <NotificationPage /> },
      { path: ROUTES.COMMUNITY, element: <CommunityListPage /> },
      { path: ROUTES.COMMUNITY_NEW, element: <CommunityPostEditorPage mode="new" /> },
      { path: ROUTES.COMMUNITY_DETAIL, element: <CommunityPostDetailPage /> },
      { path: ROUTES.COMMUNITY_EDIT, element: <CommunityPostEditorPage mode="edit" /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
