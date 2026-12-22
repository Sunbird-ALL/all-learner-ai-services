import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { AppModule } from './app.module';
import { fastifyMultipart } from '@fastify/multipart';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppClusterService } from './app-cluster.service';
import compression from '@fastify/compress';
import * as cors from 'cors';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';


async function bootstrap() {
  const appVersion = process.env.APP_VERSION ?? 'All';
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule.forRoot(process.env.DATABASE),
    new FastifyAdapter({ logger: true, bodyLimit: 30 * 1024 * 1024 }),
  );

  app.useGlobalFilters(new GlobalExceptionFilter());

  await app.register(compression, {
    global: true,
    zlibOptions: {
      level: 6,
    },
    threshold: 512,
    encodings: ['gzip', 'deflate', 'br'],
  });

  await app.register(fastifyMultipart, {
    attachFieldsToBody: 'keyValues',
    limits: {
      fileSize: 102400000,
    },
  });

  const config = new DocumentBuilder()
    .setTitle('ALL Learner AI')
    .setDescription(
      'ALL Learner AI API Spec Documentation \n\n The recommended the below flow to test:- \n 1. start using updateLearnerProfile API \n user_id & session_id are free text, that you can fill as you want and please refer them in the subsequent APIs where you use them to extract the LearnerProfile for that particular user id or session id levels. \n e.g., I have given few sample user ids and their respective session ids to play with. ideally session id needs to be unique for every time, but is not mandated now. given a user_id and session_id the profile vector will be unique. \n 2. For all Get APIs like -> GetTargets/Session/{sessionId}, GetTargets/User/{userId} use the sample session ids provided or you can use the ones that you used in updateLearnerProfile API call \n Provided below are some user Id and respective session Id to use in Get APIs or further update of learnerprofile',
    )
    .setVersion('v1')
    .addTag('scores')
    .addServer(process.env.SERVER_URL, 'Learner AI Dev Server APIs')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  // Cors aalowd for the specific url
  const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [];
  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'), false);
      }
    },
    methods: ['GET', 'POST', 'HEAD', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  });

  // content-security-policys added
  app
    .getHttpAdapter()
    .getInstance()
    .addHook('onSend', async (request, reply, payload) => {
      reply.header('X-Content-Type-Options', 'nosniff');
      reply.header('X-Frame-Options', 'DENY');
      reply.header('Content-Security-Policy', "default-src 'self'");
      reply.header('X-XSS-Protection', '1; mode=block');
      reply.header('X-App-Version', appVersion);
      return payload;
    });

  // Fastify 5 rejects a DELETE that sends "content-type: application/json" with no body (400);
  // Fastify 4 ignored the content-type there, so keep that behaviour for existing clients.
  app
    .getHttpAdapter()
    .getInstance()
    .addHook('onRequest', (request, _reply, done) => {
      const { headers } = request;
      if (
        request.method === 'DELETE' &&
        headers['transfer-encoding'] === undefined &&
        (headers['content-length'] === undefined || headers['content-length'] === '0')
      ) {
        delete headers['content-type'];
      }
      done();
    });

  await app.listen(process.env.PORT, '0.0.0.0');
}
AppClusterService.clusterize(bootstrap);
