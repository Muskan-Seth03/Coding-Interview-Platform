import { SignedIn, SignedOut, SignInButton, SignOutButton, UserButton, useUser } from '@clerk/clerk-react';
import { Navigate, replace, Route, Routes } from 'react-router';
import HomePage from '../pages/HomePage';
import ProblemsPage from '../pages/ProblemsPage';
import DashboardPage from '../pages/DashboardPage';
import { Toaster } from 'react-hot-toast';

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
      
      <Route path="/" element={!isSignedIn ? <Navigate to ="/dashboard"/> : <HomePage/>}/>
      <Route path="/dashboard" element= {isSignedIn ? <DashboardPage /> : <Navigate to={"/"} />} />      
      <Route path="/problems" element={isSignedIn ? <ProblemsPage />: <Navigate to ={"/"}/>}/>
    </Routes>

    <Toaster toastOptions={{duration: 3000}}/>
    
    {/* //todo: tanStack query and caching setup, axios */}
    </>
  );
}

export default App
