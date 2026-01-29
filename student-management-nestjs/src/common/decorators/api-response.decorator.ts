import { applyDecorators, Type } from '@nestjs/common';
import { ApiResponse, getSchemaPath } from '@nestjs/swagger';

export const ApiResponseWrapper = <TModel extends Type<any>>(
  model: TModel,
  status: number = 200,
) => {
  return applyDecorators(
    ApiResponse({
      status,
      schema: {
        properties: {
          success: {
            type: 'boolean',
            example: true,
          },
          data: {
            $ref: getSchemaPath(model),
          },
          message: {
            type: 'string',
            example: 'Operation successful',
          },
        },
      },
    }),
  );
};
