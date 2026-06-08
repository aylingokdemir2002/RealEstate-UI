import { bootstrapApplication } from '@angular/platform-browser';
import { BarController, BarElement, CategoryScale, Chart, Legend, LinearScale, Tooltip, registerables } from 'chart.js';
import { appConfig } from './app/app.config';
import { App } from './app/app';

Chart.register(...registerables, BarController, CategoryScale, LinearScale, BarElement, Tooltip, Legend);

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
