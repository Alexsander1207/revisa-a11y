import * as core from '@actions/core';
import { ejecutar } from './main.js';

ejecutar().catch((e: unknown) => core.setFailed((e as Error).message));
