import { useContext } from 'react';
import ThemeContext from '@contexts/ThemeContext.jsx';

export const useTheme = () =>{
  const data = useContext(ThemeContext);
  if (!data) throw new Error('useTheme must be used inside ThemeProvider');
  return data;
};
