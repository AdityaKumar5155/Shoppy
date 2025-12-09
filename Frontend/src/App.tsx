import { useState } from "react";

import { AuthProvider } from "./auth/AuthContext";
import { Router } from "./routes/Router";

const App = () => {
  // Simple key to force re-mount on logout if needed later
  const [appKey] = useState(0);
  return (
    <AuthProvider>
      <Router key={appKey} />
    </AuthProvider>
  );
};

export default App;
