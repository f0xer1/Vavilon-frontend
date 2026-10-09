const en = {
  username: 'Username',
  password: 'Password',
  signIn: 'Sign in',
  errors: {
    network: 'Can’t reach the server',
    invalidCredentials: 'Wrong username or password. After many attempts, wait a few minutes.',
  },
};

const uk: typeof en = {
  username: 'Логін',
  password: 'Пароль',
  signIn: 'Увійти',
  errors: {
    network: 'Немає зв’язку з сервером',
    invalidCredentials:
      'Невірний логін або пароль. Якщо спроб було багато — зачекай кілька хвилин.',
  },
};

const pl: typeof en = {
  username: 'Login',
  password: 'Hasło',
  signIn: 'Zaloguj się',
  errors: {
    network: 'Brak połączenia z serwerem',
    invalidCredentials: 'Nieprawidłowy login lub hasło. Po wielu próbach odczekaj kilka minut.',
  },
};

export const login = { en, uk, pl };
