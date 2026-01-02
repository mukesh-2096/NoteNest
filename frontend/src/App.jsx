import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/dashboard';
import Signup from './pages/signup';
import Login from './pages/login';
import Home from './pages/Home';
import AddNote from './pages/AddNote';
import Notes from './pages/Notes';
import PinnedNotes from './pages/PinnedNotes';
import Profile from './pages/Profile';
import ErrorPage from './pages/ErrorPage';
import ErrorBoundary from './components/ErrorBoundary';
import OfflineDetector from './components/OfflineDetector';


export default function App() {
	return (
		<ErrorBoundary>
			<OfflineDetector>
				<BrowserRouter>
					{/* Keep overall min height and text color, but let pages control their own width */}
							<div className="min-h-screen text-slate-900 flex flex-col">
								<main className="flex-1">
									<Routes>
										<Route path="/" element={<Dashboard />} />
										<Route path="/signup" element={<Signup />} />
										<Route path="/login" element={<Login />} />
										<Route path="/home" element={<Home />} />
										<Route path="/notes" element={<Notes />} />
										<Route path="/pinned" element={<PinnedNotes />} />
										<Route path="/note/new" element={<AddNote />} />
										<Route path="/note/:id" element={<AddNote />} />
										<Route path="/profile" element={<Profile />} />
										<Route path="/error" element={<ErrorPage />} />
									</Routes>
								</main>
							
							</div>
				</BrowserRouter>
			</OfflineDetector>
		</ErrorBoundary>
	)
}
