import * as core from '@actions/core';
import { ejecutar } from './main.js';
ejecutar().catch((e) => core.setFailed(e.message));
