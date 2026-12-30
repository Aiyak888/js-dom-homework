// задание 5: обновление вложенного объекта без мутации

export const profile = {
  id: "user-1",
  name: "Алия",
  preferences: {
    theme: "light",
    language: "ru",
    notifications: { email: true, push: false },
  },
};

const THEMES = ["light", "dark"];

export function updateTheme(profile, theme) {
  if (!THEMES.includes(theme)) {
    throw new Error(`неизвестная тема: ${theme}`);
  }

  const { preferences } = profile; // достаем вложенный объект
  const newPreferences = { ...preferences, theme }; // копия preferences с новой темой

  // новый профиль, а notifications остается тем же объектом, его мы не меняли
  return { ...profile, preferences: newPreferences };
}
