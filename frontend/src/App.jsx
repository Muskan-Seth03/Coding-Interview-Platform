import { SignedIn, SignedOut, SignInButton, SignOutButton, UserButton, useUser } from '@clerk/clerk-react';
import { Navigate, Route, Routes } from 'react-router';
import HomePage from '../pages/HomePage';
import ProblemsPage from '../pages/ProblemsPage';
import DashboardPage from '../pages/DashboardPage';
import { Toaster } from 'react-hot-toast';
import ProblemPage from '../pages/ProblemPage';

function App() {
  const { isSignedIn, isLoaded } = useUser()

  // this will get rid of flickering effect
  if (!isLoaded) return null;

  return (
    <>
    {/* <SignedOut>
      <SignInButton>
        <button>Sign In</button>
      </SignInButton>
    </SignedOut> */}

<Routes>    
      {/* //*if user hits /about endpoint, show the AboutPage  */}
      
      <Route path="/" element={!isSignedIn ? <HomePage/> : <Navigate to = {"/dashboard"} />} />
      <Route path="/dashboard" element= {isSignedIn ? <DashboardPage /> : <Navigate to={"/"} />} />      
      <Route path="/problems" element={isSignedIn ? <ProblemsPage />: <Navigate to ={"/"} />}/>
      <Route path="/problem/:id" element={isSignedIn ? <ProblemPage />: <Navigate to ={"/"} />}/>
    </Routes>

    <Toaster toastOptions={{duration: 3000}}/>
    
    {/* //todo: tanStack query and caching setup, axios */}
    {/* //*done */}

    </>
  );
}

export default App
