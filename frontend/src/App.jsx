import { useUser } from '@clerk/clerk-react';
import { Toaster } from 'react-hot-toast';
import { Navigate, Route, Routes } from 'react-router';
import DashboardPage from '../pages/DashboardPage';
import HomePage from '../pages/HomePage';
import ProblemPage from '../pages/ProblemPage';
import ProblemsPage from '../pages/ProblemsPage';
import SessionPage from '../pages/SessionPage';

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
      <Route path="/session/:id" element={isSignedIn ? <SessionPage />: <Navigate to ={"/"} />}/>
    </Routes>

    <Toaster toastOptions={{duration: 3000}}/>
    
    {/* //todo: tanStack query and caching setup, axios */}
    {/* //*done */}

    </>
  );
}

export default App
