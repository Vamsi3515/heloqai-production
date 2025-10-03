import { SignIn } from "@clerk/nextjs";

const AdminSignInPage = () => {
  return (
    <div className="relative min-h-screen bg-themebackground text-white font-inter flex flex-col items-center justify-center overflow-hidden p-4">
      {/* You can keep your cool background styles */}
      <div className="absolute top-0 left-0 w-96 h-96 dark:bg-purple-700 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
      <div className="absolute top-0 right-0 w-96 h-96 dark:bg-indigo-700 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
      
      {/* The SignIn component handles everything */}
      <SignIn 
        // This tells Clerk where to redirect after a successful sign-in.
        // It should be the main entry point for your admin section.
        afterSignInUrl="/admin/manage-admin/super-admin/dashboard" 
        // You can add afterSignUpUrl if admins can sign up themselves
        // afterSignUpUrl="/admin/setup"
      />
    </div>
  );
};

export default AdminSignInPage;
