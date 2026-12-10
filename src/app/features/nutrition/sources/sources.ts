import { Component } from '@angular/core';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { Icon } from '../../../shared/components/icon/icon';
import {
  KNOWLEDGE_BASE_VERSION,
  SOURCES,
  SOURCES_ACCESSED_AT,
} from '../../../data/nutrition/sources';

@Component({
  selector: 'pc-sources-page',
  imports: [PageHeader, Icon],
  templateUrl: './sources.html',
  styleUrl: './sources.css',
})
export class SourcesPage {
  readonly sources = SOURCES;
  readonly version = KNOWLEDGE_BASE_VERSION;
  readonly accessedAt = SOURCES_ACCESSED_AT;
}
