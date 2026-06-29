const firebaseConfig = {
   apiKey: "AIzaSyBjQHiijVppxX_UsCB4u69kF-ZGP6XHNJ0",
  authDomain: "db-app-cb524.firebaseapp.com",
  projectId: "db-app-cb524",
  storageBucket: "db-app-cb524.firebasestorage.app",
  messagingSenderId: "679978059937",
  appId: "1:679978059937:web:bc6309a959225338d888e0",
  measurementId: "G-P9WQ7P74RD"
};

firebase.initializeApp(firebaseConfig);

window.auth = firebase.auth();
window.provider = new firebase.auth.GoogleAuthProvider();

window.db = firebase.firestore();

document
  .querySelectorAll(".google-login-btn")
  .forEach(btn => {
    btn.addEventListener("click", signInWithGoogle);
  });

async function signInWithGoogle() {
  try {
    await auth.signInWithRedirect(provider);


    const user = result.user;

    localStorage.setItem(
      "currentUser",
      JSON.stringify({
        uid: user.uid,
        name: user.displayName,
        email: user.email,
        photo: user.photoURL
      })
    );

  console.log("Google User:", user);
    currentUser = {
  uid: user.uid,
  name: user.displayName,
  email: user.email,
  photo: user.photoURL,
  role: "customer"
};

saveSession({ user: currentUser });

goToCustomer();

localStorage.setItem(
  "currentUser",
  JSON.stringify(currentUser)
);



showScreen("customer-screen");
goToCustomer();
    // showScreen("customer-screen");

  } catch (error) {
    console.error(error);
    
  }
}
auth.getRedirectResult()
  .then(async (result) => {
    if (!result.user) return;

    const user = result.user;

    currentUser = {
      uid: user.uid,
      name: user.displayName,
      email: user.email,
      photo: user.photoURL,
      role: "customer"
    };

    localStorage.setItem(
      "currentUser",
      JSON.stringify(currentUser)
    );

    saveSession({ user: currentUser });

    goToCustomer();
  })
  .catch((error) => {
    console.error(error);
    toast("Google sign in failed");
  });